import { Router } from 'express';
import { EventsController } from '@controllers/eventsController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

/**
 * @swagger
 * /api/events/my-events:
 *   get:
 *     summary: Get hosted events
 *     description: Retrieve a paginated list of events that the authenticated user is hosting
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Hosted events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 events:
 *                   type: array
 *                   items:
 *                     type: object
 *                     description: Event list item with basic information
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Invalid request parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/my-events', authenticateToken, EventsController.getHostedEvents);

/**
 * @swagger
 * /api/events/upcoming:
 *   get:
 *     summary: Get upcoming events
 *     description: Retrieve a paginated list of upcoming events that the authenticated user has been invited to (with PENDING or ACCEPTED invitation status)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Upcoming events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 events:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         description: Event ID
 *                         example: "evt_123456"
 *                       title:
 *                         type: string
 *                         description: Event title
 *                         example: "Birthday Party"
 *                       startDate:
 *                         type: string
 *                         format: date-time
 *                         description: Event start date and time in ISO format
 *                         example: "2024-07-15T18:00:00.000Z"
 *                       timezone:
 *                         type: string
 *                         description: Event timezone
 *                         example: "America/New_York"
 *                       locationName:
 *                         type: string
 *                         description: Event location name
 *                         example: "Central Park"
 *                       eventType:
 *                         type: string
 *                         description: AI-classified event type
 *                         example: "celebration"
 *                       guestsCount:
 *                         type: integer
 *                         description: Number of invited guests with ACCEPTED or PENDING status
 *                         example: 12
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Invalid request parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/upcoming', authenticateToken, EventsController.getUpcomingEvents);

/**
 * @swagger
 * /api/events/{eventId}:
 *   get:
 *     summary: Get event details
 *     description: Retrieve detailed information about a specific event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The event ID
 *         example: evt_123456
 *     responses:
 *       200:
 *         description: Event details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 event:
 *                   type: object
 *                   description: Event details with weather information
 *       400:
 *         description: Invalid event ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:eventId', authenticateToken, EventsController.getEventDetails);

/**
 * @swagger
 * /api/events/create:
 *   post:
 *     summary: Create a new event
 *     description: Create a new event with the authenticated user as the host
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: Event title
 *                 example: "Birthday Party"
 *               description:
 *                 type: string
 *                 description: Event description
 *                 example: "Come celebrate John's 30th birthday!"
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 description: Event start date and time
 *                 example: "2024-07-15T18:00:00.000Z"
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 description: Event end date and time
 *                 example: "2024-07-15T22:00:00.000Z"
 *               locationName:
 *                 type: string
 *                 description: Location name
 *                 example: "Central Park"
 *               locationLat:
 *                 type: number
 *                 description: Location latitude
 *                 example: 40.7829
 *               locationLng:
 *                 type: number
 *                 description: Location longitude
 *                 example: -73.9654
 *               locationDetails:
 *                 type: string
 *                 description: Location details
 *                 example: "Building 2"
 *               visibility:
 *                 type: string
 *                 enum: [PRIVATE, FRIENDS, PUBLIC]
 *                 default: PRIVATE
 *                 description: Event visibility setting
 *               timezone:
 *                 type: string
 *                 description: America/Bogota
 *             required:
 *               - title
 *               - startDate
 *               - endDate
 *               - locationName
 *               - locationLat
 *               - locationLng
 *               - timezone
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 event:
 *                   type: object
 *                   description: Created event details
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/create', authenticateToken, EventsController.createEvent);

/**
 * @swagger
 * /api/events/{eventId}:
 *   patch:
 *     summary: Update event details
 *     description: Update event information. Only the event creator can update their events. creatorId cannot be modified.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The event ID to update
 *         example: evt_123456
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: Event title
 *                 example: "Updated Birthday Party"
 *               description:
 *                 type: string
 *                 description: Event description
 *                 example: "Come celebrate John's 30th birthday! Now with more cake!"
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 description: Event start date and time
 *                 example: "2024-07-15T19:00:00.000Z"
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 description: Event end date and time
 *                 example: "2024-07-15T23:00:00.000Z"
 *               locationName:
 *                 type: string
 *                 description: Location name
 *                 example: "Madison Square Park"
 *               locationLat:
 *                 type: number
 *                 description: Location latitude
 *                 example: 40.7424
 *               locationLng:
 *                 type: number
 *                 description: Location longitude
 *                 example: -73.9882
 *               coverPhotoUrl:
 *                 type: string
 *                 description: URL to event cover photo
 *                 example: "https://example.com/new-cover.jpg"
 *               visibility:
 *                 type: string
 *                 enum: [PRIVATE, FRIENDS, PUBLIC]
 *                 description: Event visibility setting
 *               status:
 *                 type: string
 *                 enum: [DRAFT, UPCOMING, ACTIVE, COMPLETED, CANCELLED]
 *                 description: Event status
 *     responses:
 *       200:
 *         description: Event updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 event:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Not authorized to update this event
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch('/:eventId', authenticateToken, EventsController.updateEvent);

/**
 * @swagger
 * /api/events/{eventId}:
 *   delete:
 *     summary: Delete or remove an event
 *     description: |
 *       For event creators: Soft deletes the event (preserves attendee data)
 *       For participants: Removes event from their gallery (hides from their view)
 *       Event data is preserved for other participants who haven't removed it
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The event ID to delete/remove
 *         example: evt_123456
 *     responses:
 *       200:
 *         description: Event deleted/removed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Event removed from your gallery"
 *                 isCreatorDeletion:
 *                   type: boolean
 *                   description: Whether this was a creator deletion vs participant removal
 *                   example: false
 *                 actionTaken:
 *                   type: string
 *                   enum: [deleted, cancelled, removed]
 *                   example: "removed"
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Not authorized to delete/remove this event
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:eventId', authenticateToken, EventsController.deleteEvent);

export default router;
