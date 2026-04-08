const express= require('express');
const router= express.Router();
const employeesController= require('../../controllers/employeesController');
const upload = require('../../config/multerCloudinary');
const ROLES_LIST= require('../../config/roles-list');
const verifyRoles= require('../../middleware/verifyRoles');
//const verifyJWT= require('../../middleware/verifyJWT');
router.route('/')
     .get(employeesController.getAllEmployees)
     .post(upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), employeesController.createNewEmployee)
     .put(upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), employeesController.updateEmployee)
     .delete(employeesController.deleteEmployee);
router.route('/:id')
     .get(employeesController.getEmployee)
     .put(upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), employeesController.updateEmployee)
module.exports=router;