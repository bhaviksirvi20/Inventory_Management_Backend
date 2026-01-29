import Product from '../models/Product.js';
import { cloudinary } from '../config/cloudinary.js';

export const getProducts = async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, imageUrl: bodyImageUrl } = req.body;
        let imageUrl = bodyImageUrl || '';

        if (req.file) {
            imageUrl = req.file.path;
        }

        const product = new Product({
            name,
            description,
            price,
            category,
            stock,
            image: imageUrl,
            admin: req.user._id
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            product.name = req.body.name || product.name;
            product.description = req.body.description || product.description;
            product.price = req.body.price || product.price;
            product.category = req.body.category || product.category;
            product.stock = req.body.stock || product.stock;

            if (req.body.imageUrl) {
                product.image = req.body.imageUrl;
            } else if (req.file) {
                // Delete old image from cloudinary if exists
                if (product.image) {
                    const publicId = product.image.split('/').pop().split('.')[0];
                    await cloudinary.uploader.destroy(`ims_products/${publicId}`);
                }
                product.image = req.file.path;
            }

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            if (product.image) {
                const publicId = product.image.split('/').pop().split('.')[0];
                await cloudinary.uploader.destroy(`ims_products/${publicId}`);
            }
            await product.deleteOne();
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
