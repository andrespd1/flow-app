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

/**
 * @swagger
 * /api/location/details/{placeId}:
 *   get:
 *     summary: Get detailed information about a specific place
 *     description: Retrieves detailed information for a place using its Google Place ID, including display name, formatted address, and geographic coordinates. This endpoint is useful for getting complete place information after selecting a place from autocomplete suggestions.
 *     tags: [Location]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: placeId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique Google Place ID
 *         example: "ChIJGVtI4by3t4kRr51d_Qm_x58"
 *     responses:
 *       200:
 *         description: Place details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - success
 *                 - id
 *                 - displayName
 *                 - location
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 id:
 *                   type: string
 *                   description: The unique Google Place ID
 *                   example: "ChIJGVtI4by3t4kRr51d_Qm_x58"
 *                 displayName:
 *                   type: string
 *                   description: The display name of the place
 *                   example: "Central Park"
 *                 formattedAddress:
 *                   type: string
 *                   nullable: true
 *                   description: The full formatted address of the place
 *                   example: "New York, NY 10024, USA"
 *                 shortFormattedAddress:
 *                   type: string
 *                   nullable: true
 *                   description: The short formatted address of the place
 *                   example: "New York, NY"
 *                 latitude:
 *                   type: number
 *                   description: Latitude in degrees
 *                   example: 40.785091
 *                   minimum: -90
 *                   maximum: 90
 *                 longitude:
 *                   type: number
 *                   description: Longitude in degrees
 *                   example: -73.968285
 *                   minimum: -180
 *                   maximum: 180
 *                 city:
 *                   type: string
 *                   nullable: true
 *                   description: City or locality name
 *                   example: "New York"
 *                 state:
 *                   type: string
 *                   nullable: true
 *                   description: State or administrative area
 *                   example: "New York"
 *                 country:
 *                   type: string
 *                   description: Country name
 *                   example: "United States"
 *                 countryCode:
 *                   type: string
 *                   description: ISO 3166-1 alpha-2 country code
 *                   example: "US"
 *                 neighborhood:
 *                   type: string
 *                   nullable: true
 *                   description: Neighborhood or sublocality
 *                   example: "Upper West Side"
 *                 placeTypes:
 *                   type: array
 *                   items:
 *                     type: string
 *                   description: Array of place type identifiers from Google Places
 *                   example: ["park", "tourist_attraction", "point_of_interest"]
 *                 primaryType:
 *                   type: string
 *                   nullable: true
 *                   description: Primary type of the place
 *                   example: "park"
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
 *                     - "Place ID is required"
 *                   example: "Place ID is required"
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Place not found or incomplete place details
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
 *                     - "Google Places API error"
 *                     - "Failed to get place details"
 *                   example: "Failed to get place details"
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
router.get('/details/:placeId', authenticateToken, LocationController.getPlaceDetails);

export default router;
