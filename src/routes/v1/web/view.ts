import express from "express";
import { about, home } from "../../../controllers/web/viewController";

const viewRoutes = express.Router();

viewRoutes.get("/home", home);

viewRoutes.get("/about", about);

export default viewRoutes;
