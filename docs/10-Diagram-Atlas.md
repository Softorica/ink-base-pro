INKBASE / PRO

Readable Diagram Atlas

Ten diagram types • High-resolution illustrations • Plain-English explanations

| **Document** | **Version**        | **Market**                      | **Audience**                        |
|--------------|--------------------|---------------------------------|-------------------------------------|
| DGM-04       | v4.0 • 06 Nov 2026 | USA first, future multi-country | Product / Design / Engineering / QA |

Status: DESIGN-READY SPECIFICATION BASELINE — external commercial, legal and provider approvals remain open.

Each diagram is a concept-level design model, not an executable schema. The package also includes high-resolution PNG, editable SVG and Graphviz DOT sources. Text under each image states what to learn from it.

# Use Case

Shows the studio owner, artist, client and SaaS administrator interacting with distinct capabilities. Confirm the actor and scope before designing buttons.

<img src="media/10-Diagram-Atlas/media/image1.png" style="width:4.58114in;height:7.7in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 01_use_case.svg / 01_use_case.dot

# Activity

Explains the owner signup and setup pathway from account creation to the first public booking. Essential when designing the onboarding wizard.

<img src="media/10-Diagram-Atlas/media/image2.png" style="width:3.14843in;height:7.7in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 02_activity.svg / 02_activity.dot

# Sequence

Shows how the booking/payment APIs should confirm payment based on a verified webhook and then schedule customer notification. Ordering matters.

<img src="media/10-Diagram-Atlas/media/image3.png" style="width:6.67239in;height:7.7in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 03_sequence.svg / 03_sequence.dot

# State Machine

Shows allowed booking transitions, including expiry, cancellation and no-show. UI status labels must follow this model.

<img src="media/10-Diagram-Atlas/media/image4.png" style="width:5.64796in;height:7.7in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 04_state.svg / 04_state.dot

# Class

Shows high-level domain object relationships and responsibilities. This is a conceptual object model, not every code class.

<img src="media/10-Diagram-Atlas/media/image5.png" style="width:4.93908in;height:7.7in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 05_class.svg / 05_class.dot

# Entity-Relationship Diagram

Shows the core database relations: organization, branch, member, service, booking, client, invoice and payment. Actual physical fields are defined later.

<img src="media/10-Diagram-Atlas/media/image6.png" style="width:6.75in;height:2.99765in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 06_erd.svg / 06_erd.dot

# Data Flow Diagram

Shows what information flows from users to apps, API, database, private file store, event queue and provider integrations.

<img src="media/10-Diagram-Atlas/media/image7.png" style="width:6.75in;height:4.9664in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 07_dfd.svg / 07_dfd.dot

# Component

Shows modular-monolith boundaries across identity, booking, finance, operations and notifications while keeping one cohesive backend.

<img src="media/10-Diagram-Atlas/media/image8.png" style="width:6.75in;height:4.69057in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 08_component.svg / 08_component.dot

# Deployment

Shows how traffic, frontend, backend, workers, data services, backups and monitoring are deployed in production.

<img src="media/10-Diagram-Atlas/media/image9.png" style="width:6.75in;height:4.48338in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 09_deployment.svg / 09_deployment.dot

# Flowchart

Shows create-a-custom-service rules, validation, artist availability and draft-vs-published outcomes.

<img src="media/10-Diagram-Atlas/media/image10.png" style="width:5.82842in;height:7.7in" />

Design/QA review: Check roles, privacy scopes, failure states and any data flow crossing a trust boundary. Source diagram: 10_flowchart.svg / 10_flowchart.dot
