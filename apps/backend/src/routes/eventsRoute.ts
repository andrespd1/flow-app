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
 *                     $ref: '#/components/schemas/EventListItem'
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
 * /api/events/attending:
 *   get:
 *     summary: Get attending events
 *     description: Retrieve a paginated list of events that the authenticated user is attending (accepted invitations)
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
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [DRAFT, UPCOMING, ACTIVE, COMPLETED, CANCELLED]
 *         description: Filter by event status. If not provided, excludes COMPLETED and CANCELLED events
 *     responses:
 *       200:
 *         description: Attending events retrieved successfully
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
 *                     $ref: '#/components/schemas/AttendingEventItem'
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
router.get(
	'/attending',
	authenticateToken,
	EventsController.getAttendingEvents,
);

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
router.get('/:eventId', authenticateToken, EventsController.getEvent);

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
 *                visibility:
 *                 type: string
 *                 description: America/Bogota
 *             required:
 *               - title
 *               - startDate
 *               - endDate
 *               - locationName
 *               - locationLat
 *               - locationLng
 *               - Timezone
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
 *                   $ref: '#/components/schemas/EventListItem'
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
 * /api/events/{eventId}/invite:
 *   post:
 *     summary: Send invitations to an event
 *     description: Send invitations to registered users and/or phone numbers for a specific event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The event ID to send invitations for
 *         example: evt_123456
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of registered user IDs to invite
 *                 example: ["usr_123456", "usr_789012"]
 *               phoneNumbers:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of phone numbers to invite (will create users if not registered)
 *                 example: ["+1234567890", "+0987654321"]
 *     responses:
 *       200:
 *         description: Invitations sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 results:
 *                   type: object
 *                   properties:
 *                     registeredUsers:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 2
 *                         successful:
 *                           type: integer
 *                           example: 2
 *                         failed:
 *                           type: integer
 *                           example: 0
 *                         details:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               userId:
 *                                 type: string
 *                                 example: usr_123456
 *                               success:
 *                                 type: boolean
 *                                 example: true
 *                               error:
 *                                 type: string
 *                                 nullable: true
 *                                 example: null
 *                     phoneNumbers:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 1
 *                         successful:
 *                           type: integer
 *                           example: 1
 *                         failed:
 *                           type: integer
 *                           example: 0
 *                         details:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               phoneNumber:
 *                                 type: string
 *                                 example: "+1234567890"
 *                               success:
 *                                 type: boolean
 *                                 example: true
 *                               error:
 *                                 type: string
 *                                 nullable: true
 *                                 example: null
 *                               userCreated:
 *                                 type: boolean
 *                                 example: true
 *       400:
 *         description: Invalid request data or event not found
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
 *         description: Not authorized to send invitations for this event
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
	'/:eventId/invite',
	authenticateToken,
	EventsController.sendInvitations,
);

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
