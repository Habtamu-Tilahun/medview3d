# MedView 3D

**An interactive web-based CT visualization and anatomical segmentation viewer built with Angular, TypeScript, and NiiVue.**

MedView 3D is a browser-based medical imaging application for visualizing CT volumes and their corresponding anatomical segmentation masks. It provides multiplanar image navigation, interactive 3D visualization, and controls for exploring individual anatomical structures.

The application allows users to load their own NIfTI medical imaging files without requiring a predefined dataset.

## Screenshots

### Application overview
![MedView 3D application overview](docs/screenshots/medview-overview.png)

### Multiplanar reconstruction (MPR)
![MedView 3D multiplanar reconstruction](docs/screenshots/medview-mpr.png)

### 3D visualization
![MedView 3D anatomical visualization](docs/screenshots/medview-3d.png)

### Axial view with soft-tissue window
![MedView 3D axial soft-tissue view (W: 400 HU, L: 40 HU)](docs/screenshots/medview-soft-tissue.png)

## Features

### CT visualization
- Load CT volumes in `.nii.gz` format.
- View images in axial, coronal, and sagittal orientations.
- Multiplanar reconstruction (MPR).
- Interactive slice navigation and synchronized crosshair positioning.
- CT window and level adjustment.
- Presets for different tissue visualization settings.

### Anatomical segmentation
- Load nine anatomical segmentation masks together.
- Visualize segmentation masks as overlays on the CT volume.
- Independently control the visibility of each anatomical structure.
- Adjust overlay opacity.
- Explore anatomical structures through interactive 3D rendering.

The supported anatomical structures are:

- Aorta
- Gallbladder
- Left kidney
- Right kidney
- Liver
- Pancreas
- Inferior vena cava (IVC)
- Spleen
- Stomach

### Interactive navigation
- Synchronized crosshair and slice navigation.
- Voxel-coordinate and world-coordinate readouts.
- Interactive exploration of the CT volume and segmentation overlays.

## Technology Stack

| Technology | Purpose |
|---|---|
| Angular 22 | Frontend application framework |
| TypeScript 6 | Application logic and type safety |
| NiiVue 0.69 | Medical image visualization |
| SCSS | Application styling |
| NIfTI (`.nii.gz`) | Medical imaging data format |
| RxJS | Reactive programming |

## Getting Started

### Prerequisites

- Node.js compatible with Angular 22
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/Habtamu-Tilahun/medview3d.git
cd medview3d
```

Install dependencies:

```bash
npm install
```

### Run the application

```bash
npm start
```

Open your browser and navigate to:

```text
http://localhost:4200/
```

The Angular development server supports automatic reloading when source files change.

### Production build

```bash
npm run build
```

The production build is generated in the `dist/` directory.

## Loading Medical Images

MedView 3D uses NIfTI files in `.nii.gz` format.

1. Open the application.
2. Select the CT volume (`.nii.gz`).
3. Select all nine anatomical segmentation masks together.
4. Explore the CT images using the available viewing orientations.
5. Adjust segmentation visibility and opacity to examine individual anatomical structures.
6. Use the 3D view to explore the segmented anatomy.

**Note:** The segmentation masks should correspond spatially to the selected CT volume for accurate overlay visualization.

## Project Structure

```text
medview3d/
├── public/
├── src/
│   └── app/
│       ├── components/
│       │   └── ct-viewer/
│       │       ├── ct-viewer.html
│       │       ├── ct-viewer.scss
│       │       ├── ct-viewer.ts
│       │       └── ct-viewer.spec.ts
│       ├── app.config.ts
│       ├── app.html
│       └── app.ts
├── angular.json
├── package.json
└── README.md
```

## Intended Use and Limitations

MedView 3D is an independent software development and portfolio project focused on medical image visualization and interactive anatomical segmentation.

It is intended for educational, research, and software development purposes. It has not been validated or certified for clinical diagnosis, treatment planning, or other medical decision-making.

Users are responsible for ensuring that medical imaging data is appropriately anonymized before loading or sharing it.

## Author

**Habtamu Tilahun Mekonnen**

- GitHub: [Habtamu-Tilahun](https://github.com/Habtamu-Tilahun)
- Portfolio: [habtamu.vercel.app](https://habtamu.vercel.app)
- LinkedIn: [Habtamu Tilahun Mekonnen](https://www.linkedin.com/in/habtamu-tilahun-mekonnen/)

---

*Developed as a medical imaging software and visualization project.*