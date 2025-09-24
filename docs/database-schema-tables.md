# Database Schema - ExamExpert AI

## Tabel user

| Field | Type |
|-------|------|
| _id | ObjectId |
| name | string |
| email | string |
| password | string |
| role | string |
| status | string |
| approvedBy | ObjectId |
| approvedAt | datetime |
| rejectedBy | ObjectId |
| rejectedAt | datetime |
| rejectionReason | string |
| deletedBy | ObjectId |
| deletedAt | datetime |
| teacherInfo | object |
| profilePicture | string |
| createdQuizzes | array |
| participatedQuizzes | array |
| isActive | boolean |
| createdAt | datetime |
| updatedAt | datetime |

## Tabel question

| Field | Type |
|-------|------|
| _id | ObjectId |
| content | string |
| type | string |
| subject | string |
| grade | string |
| chapter | string |
| difficulty | string |
| options | array |
| correctAnswer | string |
| explanation | string |
| createdBy | ObjectId |
| status | string |
| isApproved | boolean |
| approvedBy | ObjectId |
| approvedAt | datetime |
| rejectedBy | ObjectId |
| rejectedAt | datetime |
| rejectionReason | string |
| aiGenerated | boolean |
| tags | array |
| createdAt | datetime |
| updatedAt | datetime |

## Tabel quiz

| Field | Type |
|-------|------|
| _id | ObjectId |
| title | string |
| description | string |
| subject | string |
| grade | string |
| chapter | string |
| questions | array |
| createdBy | ObjectId |
| accessCode | string |
| duration | number |
| isActive | boolean |
| startDate | datetime |
| endDate | datetime |
| participants | array |
| createdAt | datetime |
| updatedAt | datetime |
