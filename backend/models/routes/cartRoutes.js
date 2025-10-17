const express = require("express");
const router = express.Router();
const Cart = require("../models/Cart");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Middleware to authenticate user
const auth = async(req,res,next)=>{
  const token = req.header("Authorization")?.replace("Bearer ","");
  if(!token) return res.status(401).json({message:"Unauthorized"});
  try{
    const decoded = jwt.verify(token,process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  }catch(err){res.status(401).json({message:"Invalid token"});}
}

// Get user cart
router.get("/", auth, async(req,res)=>{
  const cart = await Cart.findOne({user:req.user._id}).populate("items.product");
  res.json(cart || {items:[]});
});

// Add to cart
router.post("/add", auth, async(req,res)=>{
  const {productId,quantity} = req.body;
  let cart = await Cart.findOne({user:req.user._id});
  if(!cart){
    cart = new Cart({user:req.user._id,items:[{product:productId,quantity}]});
  }else{
    const idx = cart.items.findIndex(i=>i.product.toString()===productId);
    if(idx>=0) cart.items[idx].quantity += quantity;
    else cart.items.push({product:productId,quantity});
  }
  await cart.save();
  res.json(cart);
});

// Remove from cart
router.post("/remove", auth, async(req,res)=>{
  const {productId} = req.body;
  const cart = await Cart.findOne({user:req.user._id});
  if(cart){
    cart.items = cart.items.filter(i=>i.product.toString()!==productId);
    await cart.save();
    res.json(cart);
  }else res.status(400).json({message:"Cart not found"});
});

module.exports = router;
