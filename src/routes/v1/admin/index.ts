import express from "express";
import { getAllUsers } from "../../../controllers/admin/userController";
import { setMaintenance } from "../../../controllers/admin/systemController";
import upload from "../../../middlewares/uploadFile";
import {
  createPost,
  deletePost,
  updatePost,
} from "../../../controllers/admin/postController";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "../../../controllers/admin/productController";

const adminRoutes = express.Router();

adminRoutes.get("/users", getAllUsers);
adminRoutes.post("/maintenance", setMaintenance);

// CRUD for Posts
adminRoutes.post("/posts", upload.single("image"), createPost);
adminRoutes.patch("/posts", upload.single("image"), updatePost);
adminRoutes.delete("/posts", deletePost);

// CRUD for Products
adminRoutes.post("/products", upload.array("images", 4), createProduct);
adminRoutes.patch("/products", upload.array("images", 4), updateProduct);
adminRoutes.delete("/products", deleteProduct);

export default adminRoutes;
