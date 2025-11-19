import express from "express";
import {
  changeLanguage,
  getMyPhoto,
  testPermission,
  uploadProfile,
  uploadProfileMultiple,
  uploadProfileOptimize,
} from "../../../controllers/api/profileController";
import { auth } from "../../../middlewares/auth";
import upload, { uploadMemory } from "../../../middlewares/uploadFile";
import {
  getInfinitePostsByPagination,
  getPost,
  getPostsByPagination,
} from "../../../controllers/api/postController";
import {
  getCategoryType,
  getProduct,
  getProductsByPagination,
  toggleFavourite,
} from "../../../controllers/api/productController";
import { getProfileInfo } from "../../../controllers/admin/userController";

const userRoutes = express.Router();

userRoutes.post("/change-language", changeLanguage);
userRoutes.get("/test-permission", auth, testPermission);

userRoutes.patch(
  "/profile/upload",
  auth,
  upload.single("avatar"),
  uploadProfile
);

userRoutes.patch(
  "/profile/upload/multiple",
  auth,
  upload.array("avatar"),
  uploadProfileMultiple
);

userRoutes.patch(
  "/profile/upload/optimize",
  auth,
  upload.single("avatar"),
  // uploadMemory.single("avatar"),
  uploadProfileOptimize
);

// Just for testing
userRoutes.get("/profile/my-profile", getMyPhoto);

userRoutes.get("/profile/my-profile-info", auth, getProfileInfo);

userRoutes.get("/posts", auth, getPostsByPagination);

userRoutes.get("/posts/infinite", auth, getInfinitePostsByPagination);

userRoutes.get("/posts/:id", auth, getPost);

userRoutes.get("/products/:id", auth, getProduct);

userRoutes.get("/products", auth, getProductsByPagination); // cursor-based pagination

userRoutes.get("/filter-type", auth, getCategoryType);

userRoutes.patch("/products/toggle-favourite", auth, toggleFavourite);

export default userRoutes;
