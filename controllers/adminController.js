import Admin from '../models/Admin.js';
import Product from '../models/Product.js';

export const getAdminStats = async (req, res) => {
    try {
        const productCount = await Product.countDocuments();
        const lowStockCount = await Product.countDocuments({ stock: { $lt: 10 } });
        res.json({ productCount, lowStockCount });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
