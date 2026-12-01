# Floodwatch Response Intelligence

PROJECT: AGENTIC AI-POWERED DISASTER ASSESSMENT & RESPONSE SYSTEM

Act as a world-class UI/UX designer, senior React developer, full-stack architect and AI application designer.

Build a premium, modern, fully responsive web application called:

DISASTER AI – Intelligent Disaster Assessment & Response Platform

The first disaster scenario must focus on FLOOD DETECTION AND ASSESSMENT.

This is an AI-powered disaster management platform that combines satellite imagery, drone imagery, computer vision, geospatial analysis and multi-agent AI to identify disaster-affected regions, assess damage and recommend emergency response priorities.

IMPORTANT: I do not want a basic template or static landing page. I want a complete, visually impressive, interactive application with functional navigation, forms, charts, image previews, maps and analysis interfaces.

1. DESIGN DIRECTION

Create a premium enterprise-grade disaster intelligence platform.

Visual inspiration:

Modern geospatial intelligence dashboards.

Satellite monitoring platforms.

Emergency management command centres.

Advanced AI analytics applications.

Design language:

Dark navy blue (#101D33).

White and light grey backgrounds.

Golden yellow (#F5B900) accents.

Subtle blue highlights.

Professional typography.

Clean cards and organized layouts.

Subtle animations and hover effects.

Responsive desktop, tablet and mobile design.

The UI must look like a real commercial disaster management product, not a college project template.

Avoid excessive gradients, unnecessary animations, cartoon illustrations and generic dashboard designs.

2. APPLICATION LAYOUT

Create a professional application layout with:

SIDEBAR NAVIGATION:

Overview

Disaster Analysis

Image & Video Upload

Object Detection

Flood Segmentation

Geospatial Map

Damage Assessment

AI Response Planning

Reports

Settings

TOP NAVIGATION:

DisasterAI logo.

Search bar.

Notification icon.

User profile.

Current analysis status.

Make the sidebar collapsible and ensure all navigation links work.

3. OVERVIEW DASHBOARD

Create an impressive disaster monitoring dashboard.

Include:

Statistics cards:

Total Disaster Events

Images Analysed

Objects Detected

Flood-Affected Area

Potentially Affected Buildings

Critical Locations

Create:

Flood monitoring overview.

Recent disaster events.

Analysis activity timeline.

Detection statistics.

Flood coverage charts.

AI assessment summary.

Priority location overview.

Use realistic-looking DEMO DATA and clearly label it as simulated.

Do not present simulated statistics as real-time disaster information.

4. IMAGE AND VIDEO UPLOAD MODULE

Create a fully functional upload interface.

Features:

Drag-and-drop upload.

JPG, JPEG and PNG support.

MP4 video support.

Image preview.

Video preview.

File information.

Upload progress.

Remove and replace uploaded files.

Start AI Analysis button.

Allow users to enter:

Disaster event name.

Location.

Capture date.

Data source (Satellite / UAV / Manual Upload).

When the user clicks Analyse, connect to the Python FastAPI backend.

Backend base URL:
http://localhost:8000

Image analysis endpoint:
POST /analyze

Send uploaded files using multipart/form-data with the field name "file".

Display actual API results, including:

Object classes.

Confidence scores.

Bounding box coordinates.

Total object count.

Annotated image.

Handle loading, API errors and empty results properly.

5. OBJECT DETECTION MODULE

Create a dedicated computer vision analysis page.

Display:

Original uploaded image.

AI-annotated image.

Bounding boxes.

Object classification.

Confidence percentage.

Detection statistics.

Detection records table.

Support filtering by:

Object class.

Confidence.

Detection status.

Use YOLO-based object detection through the backend.

Make the image viewer interactive, with zoom and side-by-side original/annotated image comparison.

6. FLOOD SEGMENTATION MODULE

Create a dedicated flood detection and segmentation interface.

Features:

Original satellite/drone image.

Flood segmentation mask.

Highlighted floodwater regions.

Flood coverage estimation.

Before-and-after comparison.

Segmentation statistics.

Use a dedicated flood segmentation model through the backend.

IMPORTANT:
Do not pretend general YOLO object detection is floodwater segmentation.

If the segmentation API is not yet connected, display a clearly labelled demo state rather than fabricated AI predictions.

7. GEOSPATIAL MAP MODULE

Create a full-width interactive GIS dashboard using React Leaflet and OpenStreetMap.

Include:

Satellite/drone image locations.

Detected object markers.

Flood-affected polygons.

Building locations.

Road networks.

Hospitals.

Emergency shelters.

Geographical coordinates.

Use different marker styles for:

People.

Vehicles.

Buildings.

Flood-affected regions.

Emergency facilities.

Clicking a marker should open a detailed information panel.

Display:

Latitude.

Longitude.

Object class.

Confidence.

Timestamp.

Data source.

Support GeoJSON visualization and export.

Never invent geographical coordinates for real detections. Clearly label simulated map data.

8. DAMAGE ASSESSMENT MODULE

Create an advanced damage assessment dashboard.

Display:

Potentially affected buildings.

Flood-affected roads.

Estimated flood coverage.

Infrastructure impact.

Before-and-after image comparisons.

Location-wise assessment.

Use severity indicators:

Critical.

High.

Moderate.

Low.

Each assessment should show the evidence supporting its classification.

Do not claim structural damage based only on object detection.

9. AGENTIC AI RESPONSE PLANNING

This is one of the most important features.

Create a visually impressive multi-agent AI interface.

Implement four specialized AI agents:

AGENT 1 – IMAGE ANALYSIS AGENT

Analyses uploaded imagery.

Identifies detected objects.

Summarizes flood indicators.

AGENT 2 – GEOSPATIAL ANALYSIS AGENT

Analyses geographical coordinates.

Identifies nearby infrastructure.

Evaluates road accessibility.

Identifies relevant shelters and hospitals.

AGENT 3 – DAMAGE ASSESSMENT AGENT

Combines image and geographical findings.

Estimates infrastructure impact.

Assigns explainable priority levels.

AGENT 4 – RESPONSE PLANNING AGENT

Combines findings from other agents.

Suggests response priorities.

Recommends resource allocation.

Generates explanations.

Create an agent workflow visualization with:

Agent status.

Processing stages.

Input and output information.

Execution logs.

Final recommendation.

Show the workflow:

Image Analysis
→ Geospatial Analysis
→ Damage Assessment
→ Response Planning
→ Final Report

Agents must use actual backend results when connected. Do not create fake agent responses and present them as genuine analysis.

Require human verification for critical emergency decisions.

10. REPORT GENERATION

Create a professional report-generation module.

Include:

Disaster event summary.

Image analysis.

Object detection statistics.

Flood assessment.

Geographical records.

Damage assessment.

AI recommendations.

Timestamp.

Allow users to export:

PDF

CSV

JSON

GeoJSON

Make the PDF report professionally formatted.

11. SETTINGS AND USER EXPERIENCE

Create:

User profile settings.

Analysis configuration.

Detection confidence settings.

Model selection interface.

Data source settings.

Theme preferences.

Use reusable React components.

12. TECHNICAL REQUIREMENTS

Use:

React.js.

Vite.

TypeScript.

Tailwind CSS.

Lucide React.

React Leaflet.

Recharts.

Modern reusable components.

Use a clean component-based architecture.

Suggested structure:

src/
components/
layout/
dashboard/
charts/
maps/
upload/
analysis/
agents/
reports/

pages/
Overview.tsx
DisasterAnalysis.tsx
Upload.tsx
ObjectDetection.tsx
FloodSegmentation.tsx
GeoMap.tsx
DamageAssessment.tsx
ResponsePlanning.tsx
Reports.tsx
Settings.tsx

services/
api.ts
detectionService.ts
floodService.ts
geospatialService.ts
agentService.ts

hooks/
types/
utils/

13. BACKEND INTEGRATION

The Python FastAPI backend will handle AI model inference and processing.

Use:
http://localhost:8000

Create a centralized API service layer.

Prepare API integration for:

POST /analyze

POST /upload-video

POST /segment-flood

POST /georeference

POST /assess-damage

POST /run-agents

GET /map-data

GET /reports

Only /analyze is initially available. Do not assume the other endpoints already exist.

Make the frontend easy to integrate with the additional endpoints when they are developed.

Include proper API loading states, error messages and response validation.

14. IMPORTANT DEVELOPMENT INSTRUCTIONS

Build the complete frontend, not just the landing page.

Implement all sidebar navigation.

Ensure buttons perform their advertised actions.

Make upload and image preview functional.

Integrate the existing FastAPI image analysis endpoint.

Use reusable components.

Ensure all pages are responsive.

Include empty states and loading indicators.

Do not use fabricated results as genuine AI output.

Keep demo data clearly separated from actual analysis results.

Do not generate unnecessary backend replacements.

Do not remove working features when adding new modules.

15. FINAL EXPECTATION

I want a complete and impressive disaster intelligence platform that looks like a professional emergency management system.

The final application should demonstrate:

Image and video upload.

AI object detection.

Flood segmentation interface.

Geospatial mapping.

Damage assessment.

Multi-agent AI workflow.

Explainable emergency response recommendations.

Report generation.

Start by creating the complete application layout and implementing the Overview Dashboard, Upload Module and Object Detection Module with real FastAPI integration.

After completing these, build the remaining pages and modules progressively.

Prioritize visual quality, functional interactions, clean architecture and genuine AI integration.

Build the application now.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5dbbc5a1-c97e-59f5-bb1d-49c01e5c3c7e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
