# UBC COURSE MATCHER

## Project Description: 

UBC Course Matcher is an app designed to help UBC students discover courses that align with their preferences and practical constraints. Users complete a brief questionnaire about factors such as workload, group work, assessment structure, attendance requirements, and other course characteristics they may want to prioritize or avoid. The app compares these preferences against course characteristics and ranks the courses based on how well they match. Additionally, users can save courses that interest them and organize them into plans for either Term 1 or Term 2.

This app is tailored for UBC students who are unsure which courses might suit them or are struggling to choose between several options. While course descriptions provide useful information about course content, they do not always make it easy for students to compare courses based on their own priorities and constraints. UBC Course Matcher offers another way to explore course options and helps students keep track of courses they are considering taking.

## User Interview: 

I interviewed a friend who attends UBC. They indicated that, rather than focusing on whether a course involves mathematics, writing, or programming, they prioritize factors such as workload, grading structure, group projects, attendance requirements, and the scheduling of final exams. They also strongly supported the plan to organize courses specifically for Term 1 and Term 2. Additionally, they suggested adding features such as historical grade data, professor information, prerequisite checks, and schedule conflict detection.

Based on this feedback, I adjusted the focus of the recommendation system: instead of simply asking users about their interest in various subjects, the system now places greater emphasis on course constraints and key factors that might cause a user to drop a course (such as workload, group projects, exams, and attendance requirements). I retained the feature for planning courses across Term 1 and Term 2, as the interviewee found it particularly useful. As for features like historical grade data, professor ratings, prerequisite checks, and schedule conflict detection, I decided not to include them in the current development phase, as they would significantly increase the project's scope and complexity.

## User Stories

These user stories are prioritized because helping students evaluate and compare courses is the app's primary purpose. Checking an individual course's match score comes first, followed by viewing ranked course recommendations, whereas saving and managing courses supports the secondary workflow of course planning.

### Story 1: Check an Individual Course's Match Score

#### Statement

> As a UBC student, I want to check how well an individual course matches my preferences and constraints so that I can evaluate whether the course is suitable for me before adding other courses to my plan.

#### Success Criteria

* Given a course saved in my term plans and valid preferences, when I select the course and request its match score, then the system returns a match score between 0 and 20 for that specific course.

* Given that I want to avoid a final exam or mandatory attendance, when the selected course has either characteristic, then its match score is reduced accordingly.

* Given that I want to avoid heavy group work, when the selected course has a group work level of 3 or higher, then its match score is reduced.

* Given that the selected course's workload is higher than my preferred workload, when the system calculates its match score, then the score is reduced based on the difference between the course workload and my preferred workload.

#### Error Criteria

* Given a course code that does not exist in either term plan, when I request its match score, then the operation reports an error outcome and no match score is returned.

* Given invalid preference information, when I request a course's match score, then the operation reports an error outcome and no match score is returned.


### Story 2: View Recommended Courses

#### Statement

> As a UBC student, I want to view courses recommended by the system so that I can compare them before deciding which ones to enroll in.

#### Success Criteria

* Given that the system has generated recommendations, when I view the recommendation list, then I see the recommended courses listed from highest match score to lowest match score.

* Given that multiple courses have the same recommendation score, when I view the recommendation list, then all of those courses appear in the results.

* Given that no courses are available for recommendation, when I request to view the recommendation list, then the system returns an empty recommendation list.

#### Error Criteria

* None.


### Story 3: Add a Course to a Term Plan

#### Statement

> As a UBC student, I want to save a course to my "Term 1" or "Term 2" plan so that I can keep track of the courses I am considering taking.

#### Success Criteria

* Given a course that is not currently in my plan, when I add it to Term 1, then the course appears in my Term 1 plan.

* Given a course that is not currently in my plan, when I add it to Term 2, then the course appears in my Term 2 plan.

#### Error Criteria

* Given a course that already exists in my plan, when I attempt to add the same course again, then the operation reports an error outcome and the course is not added a second time.


### Story 4: View and Remove Planned Courses

#### Statement

> As a UBC student, I want to view and remove courses from my term plans so that I can adjust my course selections as my plans change.

#### Success Criteria

* Given that I have courses saved in both Term 1 and Term 2, when I view a specific term, then the system returns only the courses assigned to that term.

* Given a course that is currently included in a term plan, when I remove it from that term, then the course no longer appears in that term plan.

#### Error Criteria

* Given a course that is not currently included in the selected term plan, when I attempt to remove it, then the operation reports an error outcome and the plan remains unchanged.

### Story 5: Automatically Save Course Plans

#### Statement

> As a UBC student, I want my term plans to be saved automatically when I change them so that I do not lose my course selections when the application closes.

#### Success Criteria

* Given that I successfully add a course to or remove a course from a term plan, when the change is accepted, then the system saves both term plans with their current courses and term assignments.

#### Error Criteria

* Given that the system cannot write the saved data, when it attempts to save my term plans, then the operation reports an error outcome and does not report that saving succeeded.


### Story 6: Restore Saved Course Plans

#### Statement

> As a UBC student, I want my saved term plans to be restored when the application starts so that I can continue planning without adding my courses again.

#### Success Criteria

* Given valid saved course plans, when the application starts, then the system restores all saved courses to their respective Term 1 or Term 2 plans.

* Given that no save file exists, when the application starts, then the system starts with empty term plans.

#### Error Criteria

* Given saved data that cannot be read, is malformed, or violates the course plan rules, when the application attempts to restore it, then the operation reports an error outcome and refuses to restore the invalid data.

### Story 7: Search Courses in Term Plans

#### Statement

> As a UBC student, I want to search for courses in my term plans by course code or name so that I can quickly find specific courses without manually browsing through both term plans.

#### Success Criteria

* Given that I have courses saved in my term plans, when I enter a course code or name in the search field, then the system displays all matching courses from both Term 1 and Term 2.

* Given that multiple courses match my search, when the results are displayed, then the system shows each matching course along with its assigned term.

* Given that no courses match my search, when I view the search results, then the website displays a message indicating that no matching courses were found.

* Given that I clear the search field, when the search is updated, then the website displays all planned courses again.

#### Error Criteria

* Given that the system cannot retrieve the saved course plans, when I attempt to search for courses, then the website displays an appropriate error message instead of incorrectly reporting that no matching courses exist.

### Story 8: Filter Recommendations by Minimum Score

#### Statement

> As a UBC student, I want to filter course recommendations by a minimum match score so that I can focus on courses that meet my preferred level of compatibility.

#### Success Criteria

* Given that the system has generated course recommendations, when I enter a valid minimum match score, then the website displays only courses with recommendation scores greater than or equal to that value.

* Given that multiple courses satisfy the minimum score, when the filtered results are displayed, then the courses remain ranked from highest to lowest recommendation score.

* Given that no courses meet the minimum score, when I apply the filter, then the website displays a message indicating that no recommendations match the selected threshold.

* Given that I remove the minimum score filter, when the recommendation list is updated, then all original recommendations are displayed again.

#### Error Criteria

* Given that I enter an invalid minimum score, such as a negative number or a value greater than 20, when I attempt to apply the filter, then the website displays an appropriate error message and does not apply the invalid filter.

## Final Design

### Design Overview

The UBC Course Matcher application is divided into four main parts: the model, the server, the API client, and the frontend.

The model contains the core business logic of the application. The `Course` class represents individual courses and their properties, while `Preferences` represents the user's course preferences. The `CoursePlan` class manages courses in different terms through methods such as `addCourse` and `removeCourse`. The `calculateScore` and `rankCourses` functions calculate match scores and rank courses based on the user's preferences.

The server provides REST API endpoints that allow the frontend to access the application's functionality, including adding, removing, searching, and recommending courses. It also handles input validation, error responses, and the saving and loading of course plans.

The API client in `src/client/api.ts` is responsible for communication between the frontend and the server. Functions such as `fetchMatchScore`, `addCourse`, `searchCourses`, and `fetchFilteredRecommendations` send HTTP requests, validate response data, and return typed `Result` values so that the frontend can handle both successful and unsuccessful requests.

The frontend is organized into a `Dashboard` class and four controller classes:

- `MatchController` handles individual course match score requests.
- `AddCourseController` handles course creation and form submission.
- `PlansController` handles viewing, removing, and searching for courses. Its `refreshPlans` method retrieves and displays the courses in the selected term.
- `RecommendationController` handles ranked and filtered course recommendations.

The `Dashboard` manages navigation between different sections of the application through its `showPage` method. It depends on the controllers, which manage their own page elements and user interactions. The controllers depend on the API client for communication with the server and use view functions to display results.

The view functions in `src/client/view.ts` are responsible for rendering course information, search results, and recommendations without directly communicating with the server.

### Design Strengths

**1. Separation of Concerns**

The API client, controllers, and view functions have separate responsibilities. The API client handles HTTP communication, the controllers handle user interactions, and the view functions handle rendering. For example, changing how recommendation results are displayed does not require changing the recommendation algorithm or the REST API. This makes the application easier to maintain and modify.

**2. High Cohesion and Encapsulation**

Each controller is responsible for a specific part of the application and manages its own page elements and event handlers. For example, `MatchController` handles individual match score interactions, while `PlansController` handles course plan management. This keeps related functionality together and reduces the number of unrelated responsibilities within each class. Adding a new feature to course recommendations would mainly require changes to `RecommendationController` rather than unrelated controllers.

### Design Weaknesses and Improvements

**1. Repeated Logic in the API Client**

Several functions in `src/client/api.ts` contain similar logic for sending requests, handling unsuccessful responses, and validating response data. If more API endpoints are added in the future, this repeated logic may increase the amount of code that needs to be maintained. For example, changing the way server errors are handled could require modifying multiple API functions.

One possible improvement would be to extract the common request and error-handling logic into a reusable helper function while keeping endpoint-specific response validation separate. This would reduce code duplication and make adding new API endpoints easier.

**2. Coupling Between Controllers and the API Client**

The controller classes directly depend on specific functions from `src/client/api.ts`. This makes it more difficult to test controllers independently from the API client or to replace the current implementation with a different data source. For example, testing `PlansController` without a running server would require mocking its imported API functions.

One possible improvement would be to introduce API interfaces and pass their implementations into the controllers through their constructors. This would allow the controllers to use alternative implementations, such as fake API clients for testing, without modifying their internal logic.

## Demo Video

[UBC Course Matcher - Phase 3 Demo](https://youtu.be/8jT_ubGkw2E)