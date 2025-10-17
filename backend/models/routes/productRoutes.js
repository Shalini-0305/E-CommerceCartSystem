const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// Get all products
router.get("/", async (req,res)=>{
  try{
    const products = await Product.find();
    res.json(products);
  }catch(err){res.status(500).json({message:err.message});}
});

// Add product (for admin)
router.post("/", async (req,res)=>{
  const product = new Product(req.body);
  try{
    const saved = await product.save();
    res.json(saved);
  }catch(err){res.status(400).json({message:err.message});}
});

module.exports = router;
