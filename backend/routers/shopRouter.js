import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { requireRole } from "../middlewares/authorize.js";
import { buyStock, getStock, makeTransaction, getTransactions, getUsedStockQuantity, postStaffSalaries, getDailyReport, pickReport, futureOrder, getFutureOrders, reportCredit, getCreditReports, updateReport, deleteReport, addStockItems, getStockItems, makePickDateTransaction, saveReplacementData, getReplacements, deleteReplacement, getReorderInsights } from "../controllers/shopControllers.js";

const router = express.Router()

router.post("/buystock", isAuthenticated, requireRole("admin"), buyStock)
router.get("/getstock", isAuthenticated, requireRole("admin"), getStock)
router.post("/maketransaction", isAuthenticated, requireRole("admin"), makeTransaction)
router.get("/gettransactions", isAuthenticated, requireRole("admin"), getTransactions)
router.get("/getusedstockquantity", isAuthenticated, requireRole("admin"), getUsedStockQuantity)
router.post("/poststaffsalaries", isAuthenticated, requireRole("admin"), postStaffSalaries)
router.get("/getdailyreport", isAuthenticated, requireRole("admin"), getDailyReport)
router.post("/pickreport", isAuthenticated, requireRole("admin"), pickReport)
router.post("/futureorder", isAuthenticated, requireRole("admin"), futureOrder)
router.get("/getfutureorders", isAuthenticated, requireRole("admin"), getFutureOrders)
router.post("/reportcredit", isAuthenticated, requireRole("admin"), reportCredit)
router.get("/getcreditreports", isAuthenticated, requireRole("admin"), getCreditReports)
router.post("/updatereport", isAuthenticated, requireRole("admin"), updateReport)
router.post("/deletereport", isAuthenticated, requireRole("admin"), deleteReport)
router.post("/addstockitems", isAuthenticated, requireRole("admin"), addStockItems)
router.get("/getstockitems", isAuthenticated, requireRole("admin"), getStockItems)
router.post("/makepickdatetransaction", isAuthenticated, requireRole("admin"), makePickDateTransaction)
router.post("/savereplacementdata", isAuthenticated, requireRole("admin"), saveReplacementData)
router.get("/getreplacements", isAuthenticated, requireRole("admin"), getReplacements)
router.post("/deletereplacement", isAuthenticated, requireRole("admin"), deleteReplacement)
router.get("/insights/reorder", isAuthenticated, requireRole("admin"), getReorderInsights)

export default router