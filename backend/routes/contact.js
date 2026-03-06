const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Submit contact form
router.post('/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().notEmpty().withMessage('Message is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { name, email, phone, subject, message } = req.body;

      const contact = await prisma.contact.create({
        data: {
          name,
          email,
          phone: phone || null,
          subject,
          message,
          status: 'new'
        }
      });

      res.status(201).json({
        success: true,
        message: 'Thank you for your message! We will get back to you soon.',
        data: contact
      });
    } catch (error) {
      console.error('Contact form error:', error);
      res.status(500).json({
        success: false,
        message: 'Error submitting contact form',
        error: error.message
      });
    }
  }
);

module.exports = router;

