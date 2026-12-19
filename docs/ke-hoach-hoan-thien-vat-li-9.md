# Grade 9 Physics website — implementation plan

## Goal and audience

Build a complete, easy-to-understand Grade 9 Physics learning experience for one student and his older brother. The student is at an average-to-good level and primarily uses a computer. The brother assigns extra work and observes progress. The curriculum is **Khoa học tự nhiên 9, Chân trời sáng tạo**. Student-facing content must be in natural Vietnamese; this English document is a handoff for the implementing agent.

The teaching approach is **visual, interactive, and broken into small steps**. Help the student understand a concept before introducing its formula and an exercise. Keep explanations short and concrete while preserving every relevant concept, formula, condition, example, and exercise type needed for the curriculum and supplied material. Spread material across manageable steps instead of omitting it.

Use [Luyện's curriculum index](https://luyen.org/lop-9/khtn/ctst) and [refraction lesson](https://luyen.org/lop-9/khtn/ctst/c2-b04) as references for clear lesson navigation, topic structure and expandable worked examples. Write original explanations and exercises.

## Source material and coverage

The supplied [lesson files](physics/README.md) are organised according to **Kết nối tri thức**, while the product follows **Chân trời sáng tạo**. Map by concept rather than lesson number and verify each lesson against the student's textbook and its learning objectives. The supplied files are useful inputs, not independently verified proof that every requirement and exercise type is covered. Record source references and review assumptions before publishing. Do not reproduce copyrighted textbook passages or images.

Create a coverage matrix linking each Chân trời sáng tạo lesson and required concept to the relevant source file, lesson step, visual, example and practice question. Explicitly identify missing or uncertain material. Treat a lesson as complete only after the matrix is covered and the physics is checked.

| Chân trời sáng tạo topic | Lessons | Starting points in `docs/physics` |
|---|---|---|
| Mechanical energy | 2. Cơ năng; 3. Công và công suất | `bai-02.md`–`bai-04.md` |
| Light | 4. Khúc xạ ánh sáng; 5. Tán sắc ánh sáng qua lăng kính và màu sắc của vật; 6. Phản xạ toàn phần; 7. Thấu kính và kính lúp | `bai-05.md`–`bai-10.md` |
| Electricity | 8. Điện trở và định luật Ohm; 9. Đoạn mạch nối tiếp; 10. Đoạn mạch song song; 11. Năng lượng điện và công suất điện | `bai-11.md`–`bai-13.md` |
| Electromagnetism | 12. Cảm ứng điện từ; 13. Dòng điện xoay chiều | `bai-14.md`–`bai-15.md` |
| Energy and life | 14. Năng lượng của Trái Đất và năng lượng hóa thạch; 15. Năng lượng tái tạo | `bai-16.md`–`bai-17.md` |

Include an overview/review for each of the five topics. Lesson 1 is shared science orientation, rather than part of the requested Physics scope. The product should remain extensible to Chemistry and Biology later.

## Learning experience

The lesson should feel like a guided conversation, with a quiet reading column and a visible back control. Keep the experiment and the current learning step central. Avoid long paragraphs and dense blocks of formulas. Use one concept per step, everyday Vietnamese, diagrams with useful labels and a short prompt that asks the student to predict or observe something.

Each lesson should provide:

1. A real-life question and a short statement of what the student will learn.
2. An interactive experiment or suitable visual with one or two simple actions and an observation prompt.
3. A concise explanation tied to the observation, followed by additional small steps as needed to cover the topic.
4. Formulas introduced only after the concept, with symbol meanings, units, conditions and a concrete worked substitution.
5. A worked example with an expandable step-by-step solution, so the student can attempt it first.
6. Short practice with immediate, constructive explanations, followed by homework and review.
7. A compact recap and common misconceptions, with previous/next lesson navigation.

Longer explanations and full worked solutions may be revealed on request and revisited. Give the student control over moving between steps, revisiting earlier material and adjusting text size. Do not require completing every question to access an explanation. Do not claim a lesson is complete merely because its title is listed.

### Example — refraction

Ask why a straw appears bent in water. Let the student change the incident angle and medium and watch the ray. Explain the normal, angle of incidence and angle of refraction using the diagram. Introduce the relationship between the angles and refractive indices, explain each symbol, and show a numerical example. Then ask a short conceptual question and provide calculation practice with a worked solution. The simulation must identify its ideal assumptions and measure angles from the normal.

## Visual and accessibility requirements

- Use `system-ui, -apple-system, "Segoe UI", Arial, sans-serif`, with working Vietnamese diacritics and local fallback. Follow `AGENTS.md` for font and style requirements.
- Body text around 18px on desktop and at least 17px on smaller screens, comfortable line height, readable contrast, and a bounded line length. Controls, captions and feedback must also be legible.
- Prefer clear diagrams, direct labels and restrained color. Use 3D where spatial understanding benefits; use 2D for ray paths, circuits or graphs where it is clearer. Keep the interface quiet and the primary action obvious.
- Support keyboard navigation, visible focus, accessible names, meaningful feedback and a usable small-screen layout. The desktop is the first priority.
- Simulations should change in response to the student's input, label units and assumptions, and handle edge cases correctly. Never present invented values as measured data.

## Proposed experiments

| Topic | Interactive idea |
|---|---|
| Mechanical energy | Change mass, height and speed, and observe the transfer between kinetic and gravitational potential energy. |
| Work and power | Change force, displacement and time and observe work and power. |
| Light | Adjust rays through media, prisms and lenses, with labeled angles and image paths. |
| Electricity | Adjust voltage and resistance, and compare series and parallel circuits. |
| Electromagnetism | Move a magnet relative to a coil and observe an explicitly qualitative induced-current indicator. |
| Energy and life | Explore energy transformations in wind turbines, hydroelectricity and solar cells. |

## Exercises, assignments and progress

- Provide short checks during lessons, worked examples, practice by type and topic reviews. Cover school-level recognition, calculations and application.
- Automatically mark multiple-choice, true/false and numeric answers against authored answers. For numeric answers specify units, accepted formats and tolerance where relevant. Show useful explanations.
- Provide homework for each lesson. Allow the brother to assign additional questions, set due dates and request another attempt.
- Let the student type and save essay answers for the brother to review. Plan an integration boundary for a future Cloudflare-hosted model that can assess typed responses against a rubric; identify its feedback as automated and allow review. A chatbot is a later extension.
- Support two authenticated accounts with appropriate database-level access. Save attempts, answers, assignments, lesson progress and a learning streak; the brother sees activity, results and topics needing attention. Define streak rules and timezone before implementation.

## Technology and operational constraints

Use React, TypeScript, Vite and pnpm. Keep lessons and questions editable in the codebase, with content separated from rendering. Use Supabase for authentication and persistent data once configured; provide migrations and row-level security. Never expose secret keys or rely on hiding UI for authorization. Target free service tiers, with the domain as the intended expense; confirm current limits when configuring Supabase, hosting or Cloudflare. Handle service limits and errors honestly.

## Implementation sequence

1. **Audit and map knowledge.** Build the coverage matrix for all 14 lessons and five reviews. Resolve missing material and identify which content is an extension rather than a core requirement.
2. **Design the lesson model.** Separate structured learning steps, visual configuration, examples and questions from React components. Demonstrate that a new lesson can be added without duplicating the page layout.
3. **Finish one reference lesson.** Refine refraction into the complete guided experience, including simulation, small explanations, worked example, questions and accessible controls. Verify physics and edge cases.
4. **Author the full curriculum.** Implement all lessons and reviews against the coverage matrix. Maintain short, visual steps without losing required knowledge.
5. **Build simulations.** Add the relevant experiments across topics and test their formulas, units, assumptions, edge values and keyboard controls.
6. **Implement practice and homework.** Add answer checking, explanations, typed essay submissions, assignments and due dates. Verify numeric tolerance, feedback and retry behavior.
7. **Add persistence and roles.** Configure Supabase, migrations, row-level security, two accounts, progress, attempts and streaks. Verify access boundaries and cross-device persistence.
8. **Complete the brother's view.** Test assigning work, student submission, and reviewing results and unfinished assignments.
9. **Verify and deploy.** Run `pnpm build`, test desktop and small-screen layouts, Vietnamese text, keyboard use and the full two-account journey. Deploy within free-tier limits and connect the domain when available.

## Acceptance criteria

- All 14 lessons and five topic reviews can be opened and are checked against the coverage matrix and Chân trời sáng tạo objectives.
- Each lesson conveys required concepts in short, connected steps with visuals, an appropriate example and practice. Formulas include symbols, units and conditions.
- Interactions are understandable, physically sound within stated assumptions, usable by keyboard and responsive on the target devices.
- Autograded questions, typed answers, assignments and progress work end to end. Access is restricted correctly for both users.
- No unfinished feature is presented as working. The student-facing text remains Vietnamese and legible with diacritics.

## Current state

The React project has a home page and an early refraction lesson. The remaining lessons, complete exercise bank, accounts, persistence, assignments and dashboard are not finished. LLM assessment and chatbot are future integrations. This document is a plan; verify the actual repository state before implementation.
