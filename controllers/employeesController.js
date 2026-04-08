const Employee = require('../model/Employee');
const fs = require('fs');

const path = require('path');

const makeImageUrl = (imgPath, req) => {
    if (!imgPath) return '';
    if (typeof imgPath !== 'string') return '';
    const trimmed = imgPath.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed) || /^\/\//.test(trimmed)) return trimmed;
    // ensure no leading slash duplication
    const clean = trimmed.replace(/^\/+/, '');
    return `${req.protocol}://${req.get('host')}/${clean}`;
}

const makeMediaUrl = (mediaPath, req) => {
    if (!mediaPath) return '';
    if (typeof mediaPath !== 'string') return '';
    const trimmed = mediaPath.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed) || /^\/\//.test(trimmed)) return trimmed;
    // if path contains directories, use basename and route through media controller
    const base = path.basename(trimmed);
    return `${req.protocol}://${req.get('host')}/media/file/${encodeURIComponent(base)}`;
}

const getAllEmployees = async (req, res) => {
    const employees = await Employee.find().lean();
    if (!employees || employees.length === 0) return res.status(204).json({ 'message': 'No employees found.' });
    // convert image and video paths to URLS (images from /public, videos via /media/file)
    const mapped = employees.map(e => ({ ...e, image: makeImageUrl(e.image, req), video: makeMediaUrl(e.video, req) }));
    res.json(mapped);
}

const createNewEmployee = async (req, res) => {
    // For multipart/form-data, fields are in req.body, files in req.files
    if (!req?.body?.firstname || !req?.body?.lastname || !req?.body?.job) {
        return res.status(400).json({ 'message': 'First and last names are required' });
    }

    try {
        // Parse comments if sent as JSON string
        let comments = undefined;
        if (req.body.comments) {
            try {
                comments = JSON.parse(req.body.comments);
            } catch (e) {
                comments = req.body.comments;
            }
        }
        const skills = req.body?.skills ? req.body.skills : undefined;

        // Handle image and video Cloudinary URLs
        let imagePath = req.body.image;
        let videoPath = req.body.video;
        if (req.files && req.files.image && req.files.image[0]) {
            imagePath = req.files.image[0].path; // Cloudinary URL
        }
        if (req.files && req.files.video && req.files.video[0]) {
            videoPath = req.files.video[0].path; // Cloudinary URL
        }

        const result = await Employee.create({
            firstname: req.body.firstname,
            video: videoPath,
            lastname: req.body.lastname,
            job: req.body.job,
            image: imagePath,
            ...(comments && { comments }),
            ...(skills && { skills }),
            createdBy: req.user // set creator from verifyJWT middleware
        });

        res.status(201).json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
}

const updateEmployee = async (req, res) => {
    // Accept id from either body or query (for form-data)
    const id = req.body?.id || req.query?.id || req.params?.id;
    if (!id) {
        return res.status(400).json({ 'message': 'ID parameter is required.' });
    }

    const employee = await Employee.findOne({ _id: id }).exec();
    if (!employee) {
        return res.status(204).json({ "message": `No employee matches ID ${id}.` });
    }
    if (req.body?.firstname) employee.firstname = req.body.firstname;
    if (req.body?.lastname) employee.lastname = req.body.lastname;
    if (req.body?.job) employee.job = req.body.job;

    // Handle comments (parse if JSON string)
    if (req.body?.comments) {
        let comments = req.body.comments;
        if (typeof comments === 'string') {
            try { comments = JSON.parse(comments); } catch (e) {}
        }
        if (Array.isArray(comments)) {
            employee.comments = comments;
        }
    }

    if (req.body?.skills) {
        const existing = employee.skills && typeof employee.skills.entries === 'function'
            ? Object.fromEntries(employee.skills)
            : (employee.skills || {});
        employee.skills = { ...existing, ...req.body.skills };
    }

    // Handle image and video file replacement (Cloudinary URLs)
    if (req.files && req.files.image && req.files.image[0]) {
        employee.image = req.files.image[0].path; // Cloudinary URL
    }
    if (req.files && req.files.video && req.files.video[0]) {
        employee.video = req.files.video[0].path; // Cloudinary URL
    }

    const result = await employee.save();
    res.json(result);
}

const deleteEmployee = async (req, res) => {
    if (!req?.body?.id) return res.status(400).json({ 'message': 'Employee ID required.' });

    const employee = await Employee.findOne({ _id: req.body.id }).exec();
    if (!employee) {
        return res.status(204).json({ "message": `No employee matches ID ${req.body.id}.` });
    }

    // Delete image file if exists
    if (employee.image) {
        const imgPath = employee.image.startsWith('images/') ? employee.image : '';
        if (imgPath) {
            const fullImgPath = require('path').join(__dirname, '../public', imgPath);
            if (fs.existsSync(fullImgPath)) {
                try { fs.unlinkSync(fullImgPath); } catch (e) { /* ignore */ }
            }
        }
    }
    // Delete video file if exists
    if (employee.video) {
        const vidPath = employee.video.startsWith('videos/') ? employee.video : '';
        if (vidPath) {
            const fullVidPath = require('path').join(__dirname, '..', vidPath);
            if (fs.existsSync(fullVidPath)) {
                try { fs.unlinkSync(fullVidPath); } catch (e) { /* ignore */ }
            }
        }
    }

    const result = await employee.deleteOne(); //{ _id: req.body.id }
    res.json(result);
}

const getEmployee = async (req, res) => {
    if (!req?.params?.id) return res.status(400).json({ 'message': 'Employee ID required.' });

    const employee = await Employee.findOne({ _id: req.params.id }).lean();
    if (!employee) {
        return res.status(204).json({ "message": `No employee matches ID ${req.params.id}.` });
    }
    employee.image = makeImageUrl(employee.image, req);
    employee.video = makeMediaUrl(employee.video, req);
    res.json(employee);
}

module.exports = {
    getAllEmployees,
    createNewEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployee
}