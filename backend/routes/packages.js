const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all packages
router.get('/', async (req, res) => {
  try {
    const packages = await prisma.package.findMany({
      orderBy: { createdAt: 'desc' }
    });

    // Parse JSON fields
    const formattedPackages = packages.map(pkg => ({
      ...pkg,
      includes: JSON.parse(pkg.includes || '[]'),
      highlights: JSON.parse(pkg.highlights || '[]')
    }));

    res.json({
      success: true,
      data: formattedPackages
    });
  } catch (error) {
    console.error('Get packages error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: error.message
    });
  }
});

// Get single package
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const pkg = await prisma.package.findUnique({
      where: { id: parseInt(id) }
    });

    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    const formattedPackage = {
      ...pkg,
      includes: JSON.parse(pkg.includes || '[]'),
      highlights: JSON.parse(pkg.highlights || '[]')
    };

    res.json({
      success: true,
      data: formattedPackage
    });
  } catch (error) {
    console.error('Get package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching package',
      error: error.message
    });
  }
});

module.exports = router;

