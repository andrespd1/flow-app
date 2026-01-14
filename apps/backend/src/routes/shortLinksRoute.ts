import { Router } from 'express';
import { ShortLinksController } from '@controllers/shortLinksController';

const router = Router();

/**
 * @swagger
 * /r/{slug}:
 *   get:
 *     summary: Redirect to destination URL
 *     description: Redirects to the destination URL associated with the slug and tracks the event
 *     tags: [Short Links]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[a-zA-Z0-9_-]+$'
 *         description: The short link slug identifier
 *         example: "summer2026"
 *     responses:
 *       302:
 *         description: Redirect to destination URL
 *         headers:
 *           Location:
 *             schema:
 *               type: string
 *             description: Destination URL to redirect to
 *       404:
 *         description: Short link not found or fallback URL not configured
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Short link not found"
 */
router.get('/:slug', ShortLinksController.redirect);

/**
 * @swagger
 * /r/{slug}/analytics:
 *   get:
 *     summary: Get analytics for a short link
 *     description: Retrieves click statisticzs including total clicks, clicks in last 24 hours, and clicks in last hour
 *     tags: [Short Links]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[a-zA-Z0-9_-]+$'
 *         description: The short link slug identifier
 *         example: "summer2026"
 *     responses:
 *       200:
 *         description: Successfully retrieved analytics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     slug:
 *                       type: string
 *                       example: "summer2026"
 *                     destinationUrl:
 *                       type: string
 *                       example: "https://example.com/event/123"
 *                     totalClicks:
 *                       type: integer
 *                       example: 1523
 *                       description: Total number of clicks all-time
 *                     clicksLast24Hours:
 *                       type: integer
 *                       example: 87
 *                       description: Number of clicks in the last 24 hours
 *                     clicksLastHour:
 *                       type: integer
 *                       example: 12
 *                       description: Number of clicks in the last hour
 *                     createdAtUtc:
 *                       type: string
 *                       format: date-time
 *                       example: "2026-01-01T00:00:00.000Z"
 *                       description: When the short link was created
 *       404:
 *         description: Short link not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Short link not found"
 */
router.get('/:slug/analytics', ShortLinksController.getAnalytics);

export default router;
