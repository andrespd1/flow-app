import { Router } from 'express';
import { LocationController } from '@controllers/locationController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

/**
 * @swagger
 * /api/location/autocomplete:
 *   post:
 *     summary: Get place autocomplete suggestions
 *     description: Get place suggestions from Google Places Autocomplete API based on user input with optional location bias. If latitude and longitude are provided together, uses a 25km radius around the coordinates to bias results. If coordinates are omitted, returns global results. Provides up to 5 predictions that can include place names, addresses, and points of interest.
 *     tags: [Location]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               input:
 *                 type: string
 *                 description: Text string to search for places (place names, addresses, partial queries)
 *                 example: "Central Park New"
 *                 minLength: 1
 *               latitude:
 *                 type: number
 *                 description: Optional latitude for location bias (center of search area). Must be provided together with longitude.
 *                 example: 40.7829
 *                 minimum: -90
 *                 maximum: 90
 *               longitude:
 *                 type: number
 *                 description: Optional longitude for location bias (center of search area). Must be provided together with latitude.
 *                 example: -73.9654
 *                 minimum: -180
 *                 maximum: 180
 *               languageCode:
 *                 type: string
 *                 description: Language code for localized results (BCP-47 language tag)
 *                 example: "en"
 *                 pattern: "^[a-z]{2}(-[A-Z]{2})?$"
 *               regionCode:
 *                 type: string
 *                 description: Optional region code to bias results (ISO 3166-1 alpha-2 country code)
 *                 example: "US"
 *                 pattern: "^[A-Z]{2}$"
 *             required:
 *               - input
 *               - languageCode
 *     responses:
 *       200:
 *         description: Place autocomplete suggestions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 suggestions:
 *                   type: array
 *                   description: Array of location suggestions (places and query predictions)
 *                   items:
 *                     type: object
 *                     properties:
 *                       placeId:
 *                         type: string
 *                         nullable: true
 *                         description: Unique place identifier for Google Places (null for query predictions)
 *                         example: "ChIJGVtI4by3t4kRr51d_Qm_x58"
 *                       name:
 *                         type: string
 *                         description: Primary name or text of the location/query
 *                         example: "Central Park"
 *                       details:
 *                         type: string
 *                         nullable: true
 *                         description: Secondary details like address or additional info
 *                         example: "New York, NY, USA"
 *                       matches:
 *                         type: array
 *                         nullable: true
 *                         description: Character positions that match the input query
 *                         items:
 *                           type: object
 *                           properties:
 *                             startOffset:
 *                               type: number
 *                               description: Start position of the match
 *                               example: 0
 *                             endOffset:
 *                               type: number
 *                               description: End position of the match
 *                               example: 12
 *                       type:
 *                         type: string
 *                         enum: ["place", "query"]
 *                         description: Type of suggestion - 'place' for actual places, 'query' for search suggestions
 *                         example: "place"
 *       400:
 *         description: Invalid request parameters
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
 *                   enum:
 *                     - "Input is required"
 *                     - "Input must be at least 1 character long"
 *                     - "Both latitude and longitude must be provided together"
 *                     - "Language code is required"
 *                     - "Invalid region code format"
 *                     - "Invalid language code format"
 *                     - "Google Places API error"
 *                     - "Failed to get place autocomplete suggestions"
 *                   example: "Input is required"
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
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
 *                   example: "Google Places API is currently unavailable"
 */
router.post('/autocomplete', authenticateToken, LocationController.getAutocomplete);

export default router;
