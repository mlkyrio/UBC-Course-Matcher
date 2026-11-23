# UBC Course Matcher API

Every response body is JSON. Every failure response has the format `{ "error": "<message>" }`, where the message describes the error.

This document describes the REST API for the UBC Course Matcher. It explains the available endpoints, required inputs, success responses, and possible failures.

## `GET /health`

Reports the current service status.

| | |
|---|---|
| Method | `GET` |
| Path | `/health` |
| Parameters | None |
| Success | `200` with `{ "ok": true, "service": string }`. |
| Failures | None expected. |

## `GET /courses`

Retrieves the courses and total workload for a specified term.

| | |
|---|---|
| Method | `GET` |
| Path | `/courses` |
| Parameters | Required query parameter `term`, either `"TERM1"` or `"TERM2"`. |
| Success | `200` with `{ "courses": Course[], "totalWorkload": number }`. `courses` contains the courses in the requested term, and `totalWorkload` is the sum of their workload values. An empty term returns an empty array and a total workload of `0`. |
| Failures | `400` when `term` is missing or is not `"TERM1"` or `"TERM2"`. |

Example:

```text
GET /courses?term=TERM1
200
{
  "courses": [],
  "totalWorkload": 0
}
```

A `Course` object contains `code`, `name`, `workload`, `groupWork`, `hasFinalExam`, and `mandatoryAttendance`.

## `POST /courses`

Adds a course to the specified term and saves the updated course plan.

| | |
|---|---|
| Method | `POST` |
| Path | `/courses` |
| Body | A JSON object containing `code` (string), `name` (string), `workload` (number from 1 to 5), `groupWork` (number from 1 to 5), `hasFinalExam` (boolean), `mandatoryAttendance` (boolean), and `term` (`"TERM1"` or `"TERM2"`). `code` and `name` must be non-empty. |
| Success | `201` with `{ "message": "Course added successfully" }`. |
| Failures | `400` for an invalid body or course data; `409` when a course with the same code already exists; `500` if the server cannot save the updated plan. |

Example request body:

```json
{
  "code": "CPSC 110",
  "name": "Programming",
  "workload": 4,
  "groupWork": 2,
  "hasFinalExam": true,
  "mandatoryAttendance": false,
  "term": "TERM1"
}
```

Example response: 

201
```json
{
  "message": "Course added successfully"
}
```

409
```json
{
  "error": "Course already exists"
}
```


## `DELETE /courses/:code`

Removes a course from the specified term and saves the updated course plan.

| | |
|---|---|
| Method | `DELETE` |
| Path | `/courses/:code`, where `:code` identifies the course to remove. |
| Parameters | Required query parameter `term`, either `"TERM1"` or `"TERM2"`. |
| Success | `200` with `{ "message": "Course removed successfully" }`. |
| Failures | `400` for an invalid term; `404` if the specified course does not exist in the given term; `500` if the server cannot save the updated plan. |

Example:

```text
DELETE /courses/CPSC%20110?term=TERM1
200
{
  "message": "Course removed successfully"
}
```

Example (Course not found):

```text
DELETE /courses/CPSC%20121?term=TERM1
404
{
  "error": "Course does not exist"
}
```

## `POST /recommendations`

Ranks the courses in the current course plan in a specified term based on the user's preferences.

| | |
|---|---|
| Method | `POST` |
| Path | `/recommendations` |
| Body | A JSON object containing `term` (`"TERM1"` or `"TERM2"`), `preferredWorkload` (number from 1 to 5), `avoidGroupWork` (boolean), `avoidFinalExam` (boolean), and `avoidMandatoryAttendance` (boolean). |
| Success | `200` with `{ "matches": CourseMatch[] }`, sorted by score from highest to lowest. Each `CourseMatch` contains a `course` object and a numeric `score`. An empty term returns `{ "matches": [] }`. |
| Failures | `400` when the request body is invalid, required fields have incorrect types, `preferredWorkload` is outside 1–5, or `term` is invalid. |

Example request body:

```json
{
  "term": "TERM1",
  "preferredWorkload": 3,
  "avoidGroupWork": true,
  "avoidFinalExam": false,
  "avoidMandatoryAttendance": true
}
```


Example response:

200
```json
{
  "matches": [
    {
      "course": {
        "code": "ENGL 110",
        "name": "Approaches to Literature",
        "workload": 3,
        "groupWork": 2,
        "hasFinalExam": false,
        "mandatoryAttendance": false
      },
      "score": 20
    },
    {
      "course": {
        "code": "CPSC 110",
        "name": "Computation, Programs, and Programming",
        "workload": 4,
        "groupWork": 2,
        "hasFinalExam": true,
        "mandatoryAttendance": false
      },
      "score": 19
    }
  ]
}
```


The recommendation operation does not modify the saved course plan.


## `POST /courses/:code/match`

Calculates the match score for an individual course in either term based on the user's preferences.

| | |
|---|---|
| Method | `POST` |
| Path | `/courses/:code/match`, where `:code` identifies the course to evaluate. |
| Body | A JSON object containing `preferredWorkload` (number from 1 to 5), `avoidGroupWork` (boolean), `avoidFinalExam` (boolean), and `avoidMandatoryAttendance` (boolean). |
| Success | `200` with `{ "score": number }`, representing the selected course's match score from 0 to 20. |
| Failures | `400` when the request body is invalid, required fields have incorrect types, or `preferredWorkload` is outside 1–5; `404` when the course does not exist in either term. |

Example:

```text
POST /courses/CPSC%20110/match
```

Example request body:

```json
{
  "preferredWorkload": 3,
  "avoidGroupWork": true,
  "avoidFinalExam": false,
  "avoidMandatoryAttendance": true
}
```

Example response:

200
```json
{
  "score": 19
}
```

Example (Course not found):

404
```json
{
  "error": "Course not found"
}
```

Example (Invalid preferences):

400
```json
{
  "error": "Invalid preferredWorkload"
}
```

The match score operation does not modify the saved course plan.


## `GET /courses/search`

Searches for courses in both term plans by course code or name. The search is case-insensitive and supports partial matches.

| | |
|---|---|
| Method | `GET` |
| Path | `/courses/search` |
| Parameters | Required query parameter `q` (string), representing the search keyword. An empty string is allowed and returns all planned courses. |
| Success | `200` with `{ "matches": PlannedCourse[] }`. Each match contains a `course` object and its assigned `term` (`"TERM1"` or `"TERM2"`). If no courses match, an empty array is returned. |
| Failures | `400` when the query parameter `q` is missing. |

Example:

```text
GET /courses/search?q=CPSC
```

Example response:

200
```json
{
  "matches": [
    {
      "course": {
        "code": "CPSC 110",
        "name": "Computation, Programs, and Programming",
        "workload": 4,
        "groupWork": 2,
        "hasFinalExam": true,
        "mandatoryAttendance": false
      },
      "term": "TERM1"
    }
  ]
}
```

Example (No matching courses):

200
```json
{
  "matches": []
}
```

Example (Missing query parameter):

400
```json
{
  "error": "Invalid search query"
}
```

The search operation does not modify the saved course plan.


## `POST /recommendations/filter`

Filters ranked course recommendations in a specified term by a minimum match score based on the user's preferences.

| | |
|---|---|
| Method | `POST` |
| Path | `/recommendations/filter` |
| Body | A JSON object containing `term` (`"TERM1"` or `"TERM2"`), `preferredWorkload` (number from 1 to 5), `avoidGroupWork` (boolean), `avoidFinalExam` (boolean), `avoidMandatoryAttendance` (boolean), and `minScore` (number from 0 to 20). |
| Success | `200` with `{ "matches": CourseMatch[] }`, containing only courses whose scores are greater than or equal to `minScore`, sorted from highest to lowest. If no courses meet the threshold, an empty array is returned. |
| Failures | `400` when the request body is invalid, required fields have incorrect types, preferences or term are invalid, or `minScore` is outside 0–20. |

Example request body:

```json
{
  "term": "TERM1",
  "preferredWorkload": 3,
  "avoidGroupWork": true,
  "avoidFinalExam": false,
  "avoidMandatoryAttendance": true,
  "minScore": 19
}
```

Example response:

200
```json
{
  "matches": [
    {
      "course": {
        "code": "CPSC 110",
        "name": "Computation, Programs, and Programming",
        "workload": 4,
        "groupWork": 2,
        "hasFinalExam": true,
        "mandatoryAttendance": false
      },
      "score": 19
    }
  ]
}
```

Example (No matching recommendations):

200
```json
{
  "matches": []
}
```

Example (Invalid minimum score):

400
```json
{
  "error": "Invalid minScore value"
}
```

Removing the minimum score filter allows the client to retrieve all recommendations using `POST /recommendations`. The filtering operation does not modify the saved course plan.


