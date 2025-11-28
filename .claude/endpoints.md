# API Endpoints Reference

Quick reference guide for all available API endpoints in the Flow backend.

---

## Authentication ([apps/backend/src/routes/authRoute.ts](../apps/backend/src/routes/authRoute.ts))

- **Send OTP** - `POST /api/auth/send-otp` - Send one-time password for phone verification
- **Verify OTP** - `POST /api/auth/verify-otp` - Verify OTP and authenticate user
- **Check Username Availability** - `GET /api/auth/check-username/:username` - Check if a username is available (no auth required)
- **Complete Profile** - `POST /api/auth/complete-profile` - Complete user profile after phone verification (requires auth)
- **Accept Terms** - `POST /api/auth/terms-acceptance` - Accept terms and conditions (requires auth)
- **Update Phone** - `POST /api/auth/update-phone` - Update user's phone number (requires auth)
- **Logout** - `POST /api/auth/logout` - Logout and invalidate JWT token (requires auth)

---

## Users ([apps/backend/src/routes/usersRoute.ts](../apps/backend/src/routes/usersRoute.ts))

- **Get Current User** - `GET /api/users/me` - Get authenticated user information (requires auth)
- **Search Users** - `GET /api/users/search?q=query` - Search users by username (requires auth)
- **Update Profile** - `PUT /api/users/profile` - Update user profile (name, photo, language, timezone) (requires auth)
- **Delete Account** - `DELETE /api/users/account` - Soft delete user account (requires auth)

---

## Events ([apps/backend/src/routes/eventsRoute.ts](../apps/backend/src/routes/eventsRoute.ts))

- **Get Hosted Events** - `GET /api/events/my-events` - Get paginated list of events user is hosting (requires auth)
- **Get Upcoming Events** - `GET /api/events/upcoming` - Get cursor-paginated list of upcoming events user is invited to (requires auth)
- **Get Active Events** - `GET /api/events/active` - Get all currently active events where user is participating (requires auth)
- **Get Past Events** - `GET /api/events/past` - Get cursor-paginated past events for feed with all attendees and photos (requires auth)
- **Get Event Details** - `GET /api/events/:eventId` - Get detailed information about a specific event (requires auth)
- **Create Event** - `POST /api/events/create` - Create a new event (requires auth)
- **Classify Event** - `POST /api/events/classify` - AI-classify event type based on title/description (requires auth)
- **Update Event** - `PATCH /api/events/:eventId` - Update event details (creator only) (requires auth)
- **Delete Event** - `DELETE /api/events/:eventId` - Delete an event (creator only, status-dependent) (requires auth)
- **Remove Participation** - `DELETE /api/events/:eventId/remove-participation` - Remove participation from completed event (requires auth)
- **Get Calendar** - `GET /api/events/calendar` - Get user calendar view for a specific month (requires auth)

---

## Invitations ([apps/backend/src/routes/invitationsRoute.ts](../apps/backend/src/routes/invitationsRoute.ts))

- **Send Invitations** - `POST /api/invitations/send` - Send invitations to users/phone numbers (creator only) (requires auth)
- **Get Invitations** - `GET /api/invitations` - Get user's invitations with pagination and filtering (requires auth)
- **Respond to Invitation** - `PUT /api/invitations/:invitationId/:response` - Accept or decline an invitation (requires auth)
- **Resend Invitation** - `POST /api/invitations/:invitationId/resend` - Resend invitation (creator only, max 3 attempts) (requires auth)
- **Revoke Invitation** - `DELETE /api/invitations/:invitationId/revoke` - Revoke invitation (creator only) (requires auth)

---

## Location ([apps/backend/src/routes/locationRoute.ts](../apps/backend/src/routes/locationRoute.ts))

- **Autocomplete** - `POST /api/location/autocomplete` - Get place suggestions from Google Places API (requires auth)
- **Get Place Details** - `GET /api/location/details/:placeId` - Get detailed information about a place by Google Place ID (requires auth)

---

## Photo Prompts ([apps/backend/src/routes/photoPromptsRoute.ts](../apps/backend/src/routes/photoPromptsRoute.ts))

- **Generate Prompts** - `POST /api/photo-prompts/:eventId/generate` - Generate and distribute AI-powered photo prompts for event (requires auth)
- **Get Event Prompts** - `GET /api/photo-prompts/:eventId` - Get all photo prompts for an event (requires auth)
- **Upload Photos** - `POST /api/photo-prompts/:promptId/upload` - Upload dual camera photos for a prompt (requires auth)

---

## Event Photos ([apps/backend/src/routes/eventPhotosRoute.ts](../apps/backend/src/routes/eventPhotosRoute.ts))

- **Get Event Photos** - `GET /api/event-photos/event/:eventId` - Get all photos from an event (requires auth)
- **Delete Photo** - `DELETE /api/event-photos/:photoId` - Delete a specific photo (owner or creator only) (requires auth)

---

## Notifications ([apps/backend/src/routes/pushNotificationRoute.ts](../apps/backend/src/routes/pushNotificationRoute.ts))

- **Send Test Notification** - `POST /api/notifications/send-notification-dev` - Send test push notification (development only)
- **Get Notifications** - `GET /api/notifications` - Get user notifications with cursor-based pagination (requires auth)
- **Mark as Read** - `PUT /api/notifications/read` - Mark one or multiple notifications as read (requires auth)

---

## Waitlist ([apps/backend/src/routes/waitlistRoute.ts](../apps/backend/src/routes/waitlistRoute.ts))

- **Join Waitlist** - `POST /api/waitlist` - Register email for waitlist/beta access

---

## Notes

- **(requires auth)** = Endpoint requires `Authorization: Bearer <token>` header
- Most endpoints return responses extending `BaseResponse` from `@flow/shared`
- See individual route files for detailed request/response schemas and Swagger documentation
