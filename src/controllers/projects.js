
import {
    getUpcomingProjects,
    getProjectDetails,
    createProject,
    updateProject
} from '../models/projects.js';

import {
    getCategoriesByProjectId
} from '../models/categories.js';

import { getAllOrganizations } from '../models/organizations.js';
import { body, validationResult } from 'express-validator';
import {
    addVolunteer,
    removeVolunteer,
    isUserVolunteering
} from '../models/volunteers.js';

const NUMBER_OF_UPCOMING_PROJECTS = 5;

// Display upcoming projects
const showProjectsPage = async (req, res) => {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    const title = 'Upcoming Service Projects';

    res.render('projects', { title, projects });
};

// Display project details
const showProjectDetailsPage = async (req, res, next) => {
    try {
        const id = req.params.id;
        const project = await getProjectDetails(id);

        if (!project) {
            return res.status(404).render('errors/404', {
                title: 'Project Not Found'
            });
        }

        const categories = await getCategoriesByProjectId(id);
        const title = project.title;

        let isVolunteering = false;

        if (req.session.user) {
            isVolunteering = await isUserVolunteering(
                req.session.user.user_id,
                id
            );
        }

        res.render('project', {
            title,
            project,
            categories,
            isVolunteering
        });
    } catch (error) {
        next(error);
    }
};

// Display the new project form
const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Add New Service Project';

    res.render('new-project', { title, organizations });
};

// Define validation rules for the project form
const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Project title is required')
        .isLength({ min: 3, max: 150 })
        .withMessage('Project title must be between 3 and 150 characters'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Project description is required')
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters'),

    body('location')
        .trim()
        .notEmpty()
        .withMessage('Location is required')
        .isLength({ max: 200 })
        .withMessage('Location cannot exceed 200 characters'),

    body('date')
        .notEmpty()
        .withMessage('Project date is required')
        .isISO8601({ strict: true })
        .withMessage('Please provide a valid date'),

    body('organizationId')
        .isInt({ min: 1 })
        .withMessage('Please select a valid organization')
];

// Process the new project form
const processNewProjectForm = async (req, res) => {
    // Check for validation errors
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    const { title, description, location, date, organizationId } = req.body;

    try {
        const newProjectId = await createProject(
            title,
            description,
            location,
            date,
            organizationId
        );

        req.flash('success', 'New service project created successfully!');

        res.redirect(`/project/${newProjectId}`);
    } catch (error) {
        console.error('Error creating new project:', error);

        req.flash('error', 'There was an error creating the service project.');

        res.redirect('/new-project');
    }
};

// Display the edit project form
const showEditProjectForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        const projectDetails = await getProjectDetails(projectId);

        if (!projectDetails) {
            return res.status(404).render('errors/404', {
                title: 'Project Not Found'
            });
        }

        const organizations = await getAllOrganizations();

        const title = 'Edit Service Project';

        res.render('edit-project', {
            title,
            projectDetails,
            organizations
        });
    } catch (error) {
        next(error);
    }
};

// Process the edit project form
const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;

    // Check for validation errors
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect(`/edit-project/${projectId}`);
    }

    const { title, description, location, date, organizationId } = req.body;

    try {
        await updateProject(
            projectId,
            title,
            description,
            location,
            date,
            organizationId
        );

        req.flash('success', 'Service project updated successfully!');

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error updating project:', error);

        req.flash('error', 'There was an error updating the service project.');

        res.redirect(`/edit-project/${projectId}`);
    }
};

// Add the logged-in user as a volunteer
const processAddVolunteer = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        const project = await getProjectDetails(projectId);

        if (!project) {
            return res.status(404).render('errors/404', {
                title: 'Project Not Found'
            });
        }

        const added = await addVolunteer(userId, projectId);

        if (added) {
            req.flash('success', 'You are now volunteering for this project!');
        } else {
            req.flash('error', 'You are already volunteering for this project.');
        }

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

// Remove the logged-in user as a volunteer
const processRemoveVolunteer = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        const removed = await removeVolunteer(userId, projectId);

        if (removed) {
            req.flash('success', 'You have been removed as a volunteer.');
        } else {
            req.flash('error', 'You are not volunteering for this project.');
        }

        if (req.body.source === 'dashboard') {
            return res.redirect('/dashboard');
        }

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

// Export controller functions
export {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    projectValidation,
    showEditProjectForm,
    processEditProjectForm,
    processAddVolunteer,
    processRemoveVolunteer
};
