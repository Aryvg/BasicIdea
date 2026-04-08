const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const employeeSchema = new Schema({
    firstname: {
        type: String,
        required: true
    },
    lastname: {
        type: String,
        required: true
    },
    job: {
        type: String,
        required: true
    }
    ,
    image: {
        type: String,
        required: true
    }
    ,
    video: {
        type: String,
        required: false
    }
    ,
    createdBy: {
        type: String,
        required: false
    }
    ,
    // comments: {
    //     type: Map,
    //     of: String,
    //     // default: {
    //     //     comment1: 'This is the first comment',
    //     //     comment2: 'This is the second comment',
    //     //     comment3: 'Nice post!'
    //     // }
    //     comments: {
    //         type: [String],
    //         default: []
    //     }
    // },
    comments: {
        type: [String],
        default: []
    },

    skills: {
        type: Map,
        of: String,
        default: {
            skill1: 'Video-editing',
            skill2: 'Graphic design',
            skill3: 'Programming'
        }
    }
});

module.exports = mongoose.model('Employee', employeeSchema);