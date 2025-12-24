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
 *     description: Retrieve a cursor-paginated list of upcoming events that the authenticated user has been invited to (with PENDING or ACCEPTED invitation status)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: string
 *         description: Base64 encoded cursor for pagination position. Omit to get the first page.
 *         example: "eyJzdGFydERhdGUiOiIyMDI0LTA3LTE1VDE4OjAwOjAwLjAwMFoiLCJpZCI6ImV2dF8xMjM0NTYifQ=="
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
 *                       startDateUtc:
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
 *                       attendeesCount:
 *                         type: integer
 *                         description: Total number of attendees (host + invited guests with ACCEPTED or PENDING status)
 *                         example: 13
 *                       isAccepted:
 *                         type: boolean
 *                         description: Whether the user has accepted the invitation
 *                         example: true
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     limit:
 *                       type: integer
 *                       description: Number of items requested
 *                       example: 10
 *                     nextCursor:
 *                       type: string
 *                       description: Base64 encoded cursor for the next page (if available)
 *                       example: "eyJzdGFydERhdGUiOiIyMDI0LTA3LTE1VDE4OjAwOjAwLjAwMFoiLCJpZCI6ImV2dF8xMjM0NTYifQ=="
 *                     hasNext:
 *                       type: boolean
 *                       description: Whether there are more items after this page
 *                       example: true
 *                     hasPrev:
 *                       type: boolean
 *                       description: Whether there are items before this page
 *                       example: false
 *       400:
 *         description: Invalid request parameters or cursor format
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
 * /api/events/active:
 *   get:
 *     summary: Get active events
 *     description: Retrieve all currently active events where the authenticated user is participating (as creator or invited guest with accepted status)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Active events retrieved successfully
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
 *                         example: "Summer BBQ"
 *                       eventType:
 *                         type: string
 *                         nullable: true
 *                         description: AI-classified event type
 *                         example: "food"
 *                       startDateUtc:
 *                         type: string
 *                         format: date-time
 *                         description: Event start date and time in ISO format
 *                         example: "2024-07-15T18:00:00.000Z"
 *                       timezone:
 *                         type: string
 *                         description: Event timezone
 *                         example: "America/New_York"
 *                       locationPlace:
 *                         type: object
 *                         properties:
 *                           displayName:
 *                             type: string
 *                             description: Location display name
 *                             example: "Central Park"
 *                           city:
 *                             type: string
 *                             description: City name
 *                             example: "New York"
 *                       attendeeProfilePictures:
 *                         type: array
 *                         items:
 *                           type: string
 *                         description: Profile picture URLs of attendees (excluding requesting user)
 *                         example: ["https://example.com/photo1.jpg", "https://example.com/photo2.jpg"]
 *                       photoPromptsCount:
 *                         type: integer
 *                         description: Number of photo prompts generated for the event
 *                         example: 5
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/active', authenticateToken, EventsController.getActiveEvents);

/**
 * @swagger
 * /api/events/past:
 *   get:
 *     summary: Get past events for feed
 *     description: |
 *       Retrieve cursor-paginated past events where the authenticated user participated
 *       as creator or accepted invitee. Returns all attendees and photos, formatted for mobile feed.
 *       Excludes cancelled events and events where user removed participation.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: string
 *         description: Base64 encoded event ID for pagination position
 *         example: "evt_123456"
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Past events retrieved successfully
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
 *                         example: "Beerpong at Miguel's"
 *                       finalizedAtUtc:
 *                         type: string
 *                         format: date-time
 *                         description: Event end date in ISO 8601 format
 *                         example: "2025-05-10T00:00:00.000Z"
 *                       locationPlace:
 *                         type: object
 *                         properties:
 *                           displayName:
 *                             type: string
 *                             example: "Chapinero, Bogotá D.C."
 *                       users:
 *                         type: array
 *                         description: All event attendees (creator first, then alphabetically)
 *                         items:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                             name:
 *                               type: string
 *                             username:
 *                               type: string
 *                             profilePhotoUrl:
 *                               type: string
 *                               nullable: true
 *                       pictures:
 *                         type: array
 *                         description: Event photos sorted by takenAtUtc
 *                         items:
 *                           type: object
 *                           properties:
 *                             frontImageUrl:
 *                               type: string
 *                               nullable: true
 *                             backImageUrl:
 *                               type: string
 *                               nullable: true
 *                             frontThumbnailUrl:
 *                               type: string
 *                               nullable: true
 *                             backThumbnailUrl:
 *                               type: string
 *                               nullable: true
 *                             isDualCamera:
 *                               type: boolean
 *                       participantsCount:
 *                         type: integer
 *                         description: Total number of attendees
 *                         example: 9
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     nextCursor:
 *                       type: string
 *                       nullable: true
 *                       example: "evt_789012"
 *                     hasNext:
 *                       type: boolean
 *                       example: true
 *                     hasPrev:
 *                       type: boolean
 *                       example: false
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
router.get('/past', authenticateToken, EventsController.getPastEvents);

/**
 * @swagger
 * /api/events/getNextEventDate/{userId}:
 *   get:
 *     summary: Get next event date for a user
 *     description: Retrieve the date of the next upcoming event for the specified user
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to get next event date for
 *     responses:
 *       200:
 *         description: Next event date retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 date:
 *                   type: string
 *                   format: date
 *                   nullable: true
 *                   description: Next event date in YYYY-MM-DD format, or null if no upcoming events
 *                   example: "2024-12-15"
 *       400:
 *         description: Invalid request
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
router.get('/getNextEventDate/:userId', authenticateToken, EventsController.getNextEventDate);

/**
 * @swagger
 * /api/events/getMonthlySummary:
 *   get:
 *     summary: Get monthly events summary
 *     description: Retrieve count of events and their IDs grouped by date for a specific month and year
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to get monthly summary for
 *       - in: query
 *         name: month
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Month (1-12)
 *         example: 7
 *       - in: query
 *         name: year
 *         required: true
 *         schema:
 *           type: integer
 *         description: Year (e.g., 2024)
 *         example: 2024
 *     responses:
 *       200:
 *         description: Monthly summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 totalEventsCount:
 *                   type: integer
 *                   description: Total number of events in the month
 *                   example: 5
 *                 eventsByDate:
 *                   type: object
 *                   description: Events grouped by date
 *                   additionalProperties:
 *                     type: object
 *                     properties:
 *                       count:
 *                         type: integer
 *                         description: Number of events on this date
 *                         example: 2
 *                       eventIds:
 *                         type: array
 *                         items:
 *                           type: string
 *                         description: Array of event IDs
 *                         example: ["evt_123", "evt_456"]
 *                   example:
 *                     "2024-12-15":
 *                       count: 2
 *                       eventIds: ["evt_123", "evt_456"]
 *                     "2024-12-20":
 *                       count: 1
 *                       eventIds: ["evt_789"]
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
router.get('/getMonthlySummary', authenticateToken, EventsController.getMonthlySummary);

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
router.get('/:eventId/basic-info', authenticateToken, EventsController.getBasicEventInfo);

/**
 * @swagger
 * /api/events/{eventId}:
 *   get:
 *     summary: Get event details
 *     description: Retrieve detailed information about a specific event including guests, gallery, and submissions
 *     tags: [Events]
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
 *               startDateUtc:
 *                 type: string
 *                 format: date-time
 *                 description: Event start date and time
 *                 example: "2024-07-15T18:00:00.000Z"
 *               endDateUtc:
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
 *               eventType:
 *                 type: string
 *                 enum: [party, gaming, food, entertainment, outdoor, activity, social, work]
 *                 description: Optional AI-classified event type. If not provided, will be automatically classified using AI.
 *             required:
 *               - title
 *               - startDateUtc
 *               - endDateUtc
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
 * /api/events/classify:
 *   post:
 *     summary: Classify event type using AI
 *     description: |
 *       Use AI to classify an event type based on the event's title, start date, and optional description.
 *       Returns one of the following event types: party, gaming, food, entertainment, outdoor, activity, social, work.
 *       This endpoint helps users get suggested event categories when creating events.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - startDateUtc
 *             properties:
 *               title:
 *                 type: string
 *                 description: Event title
 *                 example: "John's Birthday Party"
 *               startDateUtc:
 *                 type: string
 *                 format: date-time
 *                 description: Event start date and time in ISO format
 *                 example: "2024-07-15T18:00:00.000Z"
 *               description:
 *                 type: string
 *                 description: Optional event description for better classification
 *                 example: "Come celebrate John's 30th birthday with food, drinks, and games!"
 *     responses:
 *       200:
 *         description: Event type classified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 eventType:
 *                   type: string
 *                   description: The classified event type
 *                   enum: [party, gaming, food, entertainment, outdoor, activity, social, work]
 *                   example: "party"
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
router.post('/classify', authenticateToken, EventsController.classifyEvent);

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
 *               startDateUtc:
 *                 type: string
 *                 format: date-time
 *                 description: Event start date and time
 *                 example: "2024-07-15T19:00:00.000Z"
 *               endDateUtc:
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
 *     summary: Delete an event (creators only)
 *     description: |
 *       Delete an event as the creator:
 *       - DRAFT/UPCOMING events: Deleted immediately with notifications
 *       - COMPLETED events: Can only delete after removing own participation
 *       - ACTIVE events: Cannot be deleted
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The event ID to delete
 *         example: evt_123456
 *     responses:
 *       200:
 *         description: Event deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Cannot delete event (invalid state)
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
 *         description: Only event creator can delete events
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
 *       409:
 *         description: Cannot delete ongoing event or creator must remove participation first
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:eventId', authenticateToken, EventsController.deleteEvent);

/**
 * @swagger
 * /api/events/{eventId}/remove-participation:
 *   delete:
 *     summary: Remove participation from a completed event
 *     description: |
 *       Remove your participation from a completed event:
 *       - Works for both creators and participants
 *       - Only allowed for COMPLETED events
 *       - Cleans up your photos and prompts
 *       - For creators: Required step before deleting the event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The event ID to remove participation from
 *         example: evt_123456
 *     responses:
 *       200:
 *         description: Participation removed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Invalid request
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
 *         description: Event not found or no invitation found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Participation already removed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Cannot remove participation from upcoming events (use reject invitation instead)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
	'/:eventId/remove-participation',
	authenticateToken,
	EventsController.removeParticipationFromEvent,
);

/**
 * @swagger
 * /api/events/calendar:
 *   get:
 *     summary: Get user calendar for a specific month
 *     description: |
 *       Retrieve calendar view showing event counts per day for a specific month.
 *       Returns events the user is participating in (created or invited to) excluding removed events.
 *       Groups events by date showing past and upcoming event counts.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Month (1-12)
 *         example: 7
 *       - in: query
 *         name: year
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 2020
 *           maximum: 2050
 *         description: Year
 *         example: 2024
 *     responses:
 *       200:
 *         description: Calendar retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 calendar:
 *                   type: object
 *                   description: Calendar data grouped by date
 *                   additionalProperties:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                         description: Date in YYYY-MM-DD format
 *                         example: "2024-07-15"
 *                       pastEventsCount:
 *                         type: integer
 *                         description: Number of completed events
 *                         example: 2
 *                       upcomingEventsCount:
 *                         type: integer
 *                         description: Number of upcoming/active events
 *                         example: 1
 *                       totalEvents:
 *                         type: integer
 *                         description: Total events for this date
 *                         example: 3
 *                   example:
 *                     "2024-07-15":
 *                       date: "2024-07-15"
 *                       pastEventsCount: 1
 *                       upcomingEventsCount: 2
 *                       totalEvents: 3
 *                     "2024-07-20":
 *                       date: "2024-07-20"
 *                       pastEventsCount: 0
 *                       upcomingEventsCount: 1
 *                       totalEvents: 1
 *                 month:
 *                   type: integer
 *                   description: Requested month
 *                   example: 7
 *                 year:
 *                   type: integer
 *                   description: Requested year
 *                   example: 2024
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
router.get('/calendar', authenticateToken, EventsController.getUserCalendar);

export default router;
