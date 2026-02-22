const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });
};

exports.registerUser = async (req, res) => {
    console.log('Registration request received:', JSON.stringify(req.body));
    const { name, email, password, role, organizationName, organizationType } = req.body;

    if (!name || !email || !password || !role || !organizationName) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const normalizedEmail = email.toLowerCase();
    const normalizedOrgName = organizationName.trim();

    try {
        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) {
            console.log(`User already exists: ${normalizedEmail}`);
            return res.status(400).json({ message: 'A user with this email already exists' });
        }

        // Handle Organization lookup/creation
        let organization = await Organization.findOne({
            name: { $regex: new RegExp(`^${normalizedOrgName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
        });

        if (!organization) {
            console.log(`Creating new organization: ${normalizedOrgName}`);
            organization = await Organization.create({
                name: normalizedOrgName,
                type: organizationType || 'Company'
            });
        } else {
            console.log(`Joining existing organization: ${normalizedOrgName}`);
        }

        const isRoleAdmin = role.toLowerCase() === 'admin';

        console.log(`Creating user: ${normalizedEmail} with role ${role} in org ${organization.name}`);
        const user = await User.create({
            name,
            email: normalizedEmail,
            password,
            role,
            organization: organization._id
        });

        if (isRoleAdmin && !organization.admin) {
            organization.admin = user._id;
            await organization.save();
        }

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            organization: {
                _id: organization._id,
                name: organization.name
            },
            token: generateToken(user._id)
        });
    } catch (error) {
        console.error('Registration Error Details:', error);
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

exports.loginUser = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    const normalizedEmail = email.toLowerCase();
    console.log(`Login attempt for: ${normalizedEmail}`);
    try {
        const user = await User.findOne({ email: normalizedEmail }).populate('organization');
        if (!user) {
            console.log(`User not found: ${normalizedEmail}`);
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.matchPassword(password);
        console.log(`Password match result: ${isMatch}`);

        if (isMatch) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                organization: user.organization,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
