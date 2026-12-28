# Tanaw System Design

The plan we follow while building. When a decision changes, change it here.
Status: sections 1–6 agreed with James on 2026-12-28; section 7 is a draft for James to review. The group and sir have not seen it yet.

## 1. What we are building now

A clickable prototype for sir's approval. Design matters as much as flow. The group sees it before sir.
No database, real login or AI calls yet. All data is invented.

## 2. System in short

Tanaw checks mock exam questions, helps faculty fix them, then predicts who is at risk and why.
One system for many programs: each program has its own subjects, questions and chair.
Demo program: Accountancy (CPA exam). LET and others stay supported.

| User | Does |
|---|---|
| Student | Takes practice and mock exams; sees own results and own risk |
| Faculty | Adds questions and picks the subject; reviews item analysis and AI suggestions; sees own students' scores in the subject they teach |
| Program chair | Sees everyone in their program, including risk |
| Admin | Accounts and subject lists (not in the prototype) |

## 3. Rules

- Practice exams show answers right away. Mock exam answers stay hidden until faculty release them.
- Item flags (keep / revise / discard) are rules in code, not AI. Faculty can override with a reason.
- AI suggests fixes for weak questions. Faculty can edit, approve or reject.
- Passing risk shows as Low / Medium / High with reasons, not a percentage. In the prototype the labels are On track / Borderline / Would fail now, from a sample rule (James, 2026-12-28).
- Students see only their own risk; the chair sees the whole program; faculty see the names and scores of their own students, only in the subject they teach, with no risk label (James, 2026-12-28; ask sir and the group).
- No importing of outside results. The prediction model is trained by our group before release, not by the chair.

## 4. Screens

| # | User | Screen |
|---|---|---|
| 1 | All | Login (pick a role) |
| 2 | Faculty | Question bank |
| 3 | Student | Mock exam with timer |
| 4 | Faculty | Item analysis: chart of difficulty vs discrimination, with flags |
| 5 | Faculty | AI suggestion: old and suggested question side by side |
| 6 | Student | Readiness: weak subjects and risk |
| 7 | Chair | Dashboard: who is at risk and why |
| 10 | Faculty | My students: own class's scores in one subject, plus topics to teach again |
| 8 | Proposed | Exam blueprint (questions per subject) |
| 9 | Proposed | Before-and-after statistics for revised questions |

Screens 8 and 9 are not agreed by the group yet.

## 5. Tech and setup

- Same stack as `solar-portfolio`: Next.js, React, TypeScript, Tailwind, shadcn on Base UI (`base-nova`), lucide, motion, Biome, Bun.
- Project: WSL, `/home/sol/projects/tanaw` (private repo github.com/miirasol/tanaw).
- Buttons work with sample data. Question bank, approvals and the mock attempt last until the browser tab is closed; other screens reset on refresh.
- Screens for laptop first; student screens also work on phones. English text.
- Shared by Vercel link, hidden from search engines. Ask James before publishing.
- After each screen, explain the files in plain words.

## 6. Build order

1. Three styles of screen 4: one like propertyauctions.ph (white, dark navy, rounded cards, pill tags), one like `solar-portfolio`, one clearly different. James picks one.
2. Screens 5 and 7.
3. The rest.

## 7. How the real system works

Drafted 2026-12-28. **[Source]** = taken from a paper or law we read. **[Ours]** = our own choice, to be confirmed by the group, sir or the client.

### 7.1 Item analysis

**What counts:** each student's first attempt at a mock exam, analyzed one subject at a time. Practice exams don't count, because answers show right away. A blank counts as wrong and is shown separately.

| Statistic | Formula |
|---|---|
| Difficulty | students who got it right ÷ all students |
| Discrimination | (share right in the top 27%) − (share right in the bottom 27%), ranked by subject score |
| Choice share | students who picked the choice ÷ all students |
| Reliability (KR-20) | one number for the whole subject exam |

- Group size = 27% of the students, rounded. If students tie at the edge of a group, the tied students share the remaining places equally, so sorting order never changes the result. **[Ours]**
- Round to two decimals first, then compare with the cut-offs.

**Flags.** Check from top to bottom; the first match wins.

| Flag | Rule |
|---|---|
| **Discard** | Discrimination below 0.19 **and** difficulty outside 0.30–0.70 |
| **Revise** | Any one of: discrimination below 0.30; difficulty outside 0.30–0.70; two or more wrong choices each picked by under 5% |
| **Keep** | Everything else. One wrong choice under 5% adds a note, not a flag |

- **Negative discrimination** also shows "Check the answer key first", whatever the flag.
- Discard means "suggested for removal". Faculty confirm it, and the question is retired, never deleted.

**Where the cut-offs come from**

| Cut-off | Source |
|---|---|
| Difficulty 0.30–0.70; discrimination 0.30 and 0.19; discard only when both are bad | **[Source]** *Development and validation of curriculum-based problem-solving MCQ classroom tests in mathematics* (Mata et al., 2026) |
| 5% for a weak wrong choice | **[Source]** *Item analysis: the impact of distractor efficiency...* (Rezigalla et al., 2024); same rule in Dayadaya & Sermona (2024), *Analysis of Distractor Efficiency...* |
| One weak wrong choice is still acceptable | **[Ours]**, based on Rezigalla et al. (2024), who rate an item with one weak choice "Good" and with two "Moderate" |
| Negative discrimination: check for a wrong key or unclear wording | **[Source]** Mata et al. (2026) |

If sir asks:
- *Why these numbers?* Papers differ. *Analysis of Multiple-Choice Questions...* (Obon & Rey, 2019) uses 0.26–0.75 for difficulty; Rezigalla et al. (2024) use 25–78%. We follow one recent Philippine study instead of mixing several.
- *Mata et al. are not fully consistent.* Their method section discards items that fail **both** checks. Their results tables discard items that fail **either** one, and their recommendations table says revise. We follow the method section, because Tanaw's purpose is to help fix questions.
- *One difference from Mata et al.:* they compute difficulty from the top and bottom groups only. We use all students, as in *Item Analysis of Achievement Tests Based on Small Numbers of Examinees* (Kromrey & Bacon, 1992).

**Few students**

| Students | What Tanaw shows |
|---|---|
| Under 20 | Statistics only, no flags: "Not enough students to judge" |
| 20 to 159 | Flags, with "Based on N students; may change" |
| 160 or more | Flags, no warning |

**[Source]** Kromrey & Bacon (1992): discrimination runs too low in very small groups, and this mostly disappears at 20 students. It is still imprecise there (standard error 0.15 to 0.28) and only drops below 0.10 at 160. So with 50 students, 0.25 and 0.32 are not really different. Using 20 and 160 as our limits is **[Ours]**.

### 7.2 Prediction

A model can only learn from records that include board results. Following sir's advice, **our group** gets that data: a real dataset found online (e.g. Kaggle) or synthetic data. The chair does not enter past results. There are two stages, and the screen always says which one is in use.

**Stage 1: passing rule (works from day one).** Compares the latest full mock exam with the program's own passing rule. This is a readiness check, **not** a prediction.

| Risk | CPA exam | Other programs |
|---|---|---|
| **Low** | Average 75 or higher, every subject 65 or higher | Meets the program's full passing rule |
| **Medium** | Average 65 to below 75; or 75 and up with a subject below 65 | Up to 10 points below the average; or a subject below its minimum |
| **High** | Average below 65 | More than 10 points below the average |

- **[Source]** CPA rule (75 average, no subject below 65): Republic Act No. 9298, Section 16. LET rule (75 average, no subject below 50): PRC Resolution No. 228 (1996).
- **[Ours]** The 10-point band.
- **Quick check** with the 30 students listed in *Mock board examination results as predictors in the Licensure Examination for CPAs* (Camacho et al., 2024), using averages only (it lists no subject scores):

| Mock average | Students | Reached a 75 board average |
|---|---|---|
| 75 or higher | 3 | 3 |
| 65 to below 75 | 13 | 2 |
| Below 65 | 14 | 0 |

This is our own computation on one small school, so it is encouraging, not proof. The bands were not tested on anyone else.

**Stage 2: trained model (trained by our group on online or synthetic data).**
- **Method:** logistic regression with shrinkage (which stops it from being overconfident on little data). It gives a chance of passing and its reasons can be explained. In *Engineering Students' Performance Prediction on Board Examination...* (Batoon & Cabral, 2025), it had the best test accuracy of four methods, but only 66.7%, and Naïve Bayes was slightly ahead in cross-validation (62.9% vs 62.2%). So we choose it for being explainable, not for being clearly more accurate.
- **Inputs, only two (planned):** mock exam average and GWA. The training data must have the same inputs, so this may change with the dataset we find. The student enters their own GWA. **[Ours]** These were by far the two strongest in Batoon & Cabral (2025). Mock scores also separated passers from non-passers in *Predicting Success in Professional Licensure Examinations...* (Garcia & Orilla, 2026).
- **Output:** passed or not, first-time takers only. A conditional CPA result counts as not passed. **[Ours]**
- **Risk from the chance of passing [Ours]:** Low = 70% or more; Medium = 40% to below 70%; High = below 40%. The chair should agree to these. Screens show the label, not the percentage.

**Training data: two options**

| Option | Good | Limits |
|---|---|---|
| **Real dataset online** (try first) | Real students and real results | It must have a mock or pre-board score, a grade average and pass/fail. It may be from another country, exam or grading scale. Check its license and where it came from |
| **Synthetic data** (fallback) | We can always make it, with no privacy issue | The model only learns the patterns we put in, so its accuracy proves nothing about real students |

- Base synthetic data on published numbers, not guesses. Garcia & Orilla (2026) give mock exam averages for passers (80.87, SD 8.55) and non-passers (70.02, SD 9.01) from 933 graduates.
- The 30 real score pairs printed in Camacho et al. (2024) can be a small outside check, on mock scores only.
- Research still needed: how other studies make and use synthetic data for prediction.
- Either way, screens and the paper say what the model was trained on, and that it has not been tested on the client's own students.

**How many real records are enough** (synthetic rows don't count, since we can make any number)

| Real records with known results | What happens |
|---|---|
| None (synthetic only) | Stage 2 marked "Demo"; Stage 1 gives the actual risk label |
| Below the first minimum (150 to 201) | Same as above |
| Between the two minimums | Stage 2, marked "Preliminary" |
| Second minimum (196 to 385) or more | Stage 2, naming the dataset used |

| Pass rate in the data | First minimum | Second minimum |
|---|---|---|
| 15% | 201 | 196 (use 201) |
| 20% | 180 | 246 |
| 30% | 160 | 323 |
| 50% | 150 | 385 |

These come from the formulas in *Calculating the sample size required for developing a clinical prediction model* (Riley et al., 2020), for two inputs. The first keeps overfitting small, assuming the model explains 15% of the variation, the paper's cautious example. The second estimates the pass rate within 5 points. Turning on a "Preliminary" model between them is **[Ours]**; the paper asks for the larger number. **A third input would raise the first minimum by half.**

**What we can claim at the defense:** Stage 1 works, and Stage 2 is built and tested on the data we name. We can't claim it predicts our client's board results. With synthetic data, any accuracy shown is only a check that the system runs correctly.

**What "reasons" means**
- Stage 1: the parts of the rule not met, e.g. "Taxation is 58; the minimum is 65".
- Stage 2: the input that pulls the student furthest below the average past passer, e.g. "Mock average is lower than most passers".
- Both: the student's weakest subjects.
- Reasons describe scores. They never claim a cause.

**Fair mock scores:** questions that faculty confirm as discarded, or that had a wrong key, are removed or rescored for everyone before risk is computed. This is how item analysis and prediction connect. Mock exams of different difficulty are still not directly comparable, which is a limitation to state.

**Checking Stage 2**
- Train on all records and check with bootstrapping, not by splitting the data (Riley et al., 2020). Testing on the client's real board results is future work.
- Report how many students who failed were caught, not only accuracy. In *Prediction Models for Licensure Examination Performance...* (Tarun, 2017), overall accuracy was 89.29% but only 4 of 9 failures were caught.
- Compare with Stage 1. If the model is not better, keep Stage 1.

### 7.3 User flows

- **Faculty, questions:** add question → pick subject → put in a mock exam → open it to students → close → release answers.
- **Faculty, fixing:** open item analysis → pick a flagged question → check the key → ask for an AI suggestion → edit, approve or reject → approved text becomes a new version with no statistics yet.
- **Student:** log in → privacy notice and consent → practice or mock exam → results after release → readiness with weak subjects.
- **Chair:** dashboard → filter by risk → open a student → see reasons and weak subjects.
- **Admin:** accounts, programs, subjects and passing rules.

### 7.4 Database tables

| Table | Holds |
|---|---|
| `programs` | Name, passing average, subject minimum |
| `subjects` | Program, name |
| `users` | Name, email, role, program |
| `classes` | Subject, faculty member, school year |
| `class_students` | Class, student |
| `student_records` | Student, batch, GWA, consent date |
| `questions` | Subject, author, status (active or retired) |
| `question_versions` | Question, text, choices, correct choice, version number |
| `exams` | Program, title, type (practice or mock), time limit, open, close and release dates |
| `exam_questions` | Exam, question version, order |
| `attempts` | Student, exam, start and submit times |
| `answers` | Attempt, question version, chosen choice (or blank) |
| `item_results` | Exam, question version, statistics, number of students, flag, faculty decision and reason |
| `ai_suggestions` | Question version, suggested text, model used, status, reviewer |
| `risk_results` | Student, exam, stage used, label, reasons, date |
| `activity_log` | Who viewed or changed what, and when |

The training data stays outside this database; Tanaw only stores the finished model's settings.

Answers point to a **version** of a question, never just the question. Otherwise, editing a question would mix old and new statistics.

### 7.5 AI suggestions

- **Sent:** subject, question, choices, correct answer, difficulty, discrimination, share per choice and the flag reasons.
- **Never sent:** names, IDs, emails, individual answers, scores, GWA, risk or board results.
- **Returned:** a new question, four choices, the correct answer and a short note on what changed. Tanaw rejects anything incomplete.
- AI never sets flags, changes a live question or computes risk. Faculty approve everything: in *Can LLMs detect item flaws in the questions they have generated?* (Gorgun, 2026), the AI's own checker still wanted changes to 21 of 60 questions after two rounds of revision.
- **Model: not chosen.** Give 2 or 3 models the same 20 flagged questions, have faculty rate the results without knowing which is which, then compare quality and cost. The provider must not train on our questions, since they are unreleased exam content.

### 7.6 Login, permissions and privacy

| Data | Student | Faculty | Chair | Admin |
|---|---|---|---|---|
| Questions and answer keys | After release | Own program | Own program | No |
| Item analysis | No | Own program | Own program | No |
| Scores | Own | Own students, only the subject they teach | Own program | No |
| Risk and reasons | Own | No | Own program | No |
| GWA | Own | No | Own program | No |
| Accounts and subjects | No | No | No | Yes |

- The server checks permission on every request. Hiding a button is not enough.
- School accounts only. The admin creates them; no open sign-up.
- **[Source]** Data Privacy Act (RA 10173): information about a person's **education** is sensitive personal information (Section 3). One allowed basis for using it is consent given beforehand for a specific purpose (Section 13). Data must also be limited to what is needed and kept only as long as needed (Section 11).
- So: a clear consent screen, only GWA collected beyond exam data, and an end date for keeping records (to be set with the client). Students who decline can still take exams, but get no risk label.
- Risk is used to offer help, never to stop someone from taking the board exam.
- Ask the school's data protection officer to review this before real data is used.

### 7.7 To decide

1. **Training data for Stage 2:** real dataset online or synthetic? Look for a dataset first, and research how synthetic data is used for prediction. The chair does not enter past results (James, 2026-12-28, from sir's advice).
2. Do faculty and the chair accept the cut-offs and risk bands marked [Ours]?
3. AI model (test in 7.5).
4. Client questions: which program and school; mock boards on paper or computer; how many past batches have mock scores matched with board results; consent to use them; a subject list.
