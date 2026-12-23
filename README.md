# MedView 3D

**An interactive web-based CT viewer for visualizing anatomical segmentation masks, built with Angular, TypeScript, and NiiVue.**

MedView 3D is a browser-based medical imaging application for visualizing CT volumes and their corresponding anatomical segmentation masks. It provides multiplanar image navigation, interactive 3D visualization, and controls for exploring individual anatomical structures.

### Application overview
![MedView 3D application overview](docs/screenshots/medview-overview.png)

### 3D visualization
![MedView 3D anatomical visualization](docs/screenshots/medview-3d.png)

### Axial view with soft-tissue window and coordinate readout
![MedView 3D axial soft-tissue view (W: 400 HU, L: 40 HU)](docs/screenshots/medview-soft-tissue-coordinates.png)

### Anatomical segmentation overlays
![MedView 3D multiplanar reconstruction](docs/screenshots/medview-segmentations.png)

## Features

### CT visualization
- Load CT volumes in NIfTI format (`.nii` and `.nii.gz`).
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
| NIfTI (`.nii`, `.nii.gz`) | Medical imaging data format |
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

## Usage

1. Start the application.
2. Load a CT volume in `.nii` or `.nii.gz` format.
3. Select the corresponding anatomical segmentation masks (up to nine) together.
4. Switch between axial, coronal, sagittal, MPR, and 3D views.
5. Adjust window and level using the available CT presets or custom values.
6. Toggle individual segmentation masks and adjust their opacity.
7. Navigate through the volume and inspect voxel and world coordinates.
8. Use the 3D view to visualize the anatomical structures from different angles.

**Note:** The segmentation masks should correspond spatially to the selected CT volume for accurate overlay visualization.

## Project Structure

```text
medview3d/
├── docs/
│   └── screenshots/
│       ├── medview-3d.png
│       ├── medview-mpr.png
│       ├── medview-overview.png
│       └── medview-soft-tissue.png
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

MedView 3D is a research software project developed to explore interactive CT visualization and the display of anatomical segmentation masks.

MedView 3D is not a clinically validated or certified medical device. It is intended for research and educational purposes only and must not be used for diagnosis, treatment planning, or clinical decision-making.

Only use appropriately anonymized medical imaging data. Do not load or share identifiable patient information.

## Author

**Habtamu Tilahun Mekonnen**

- GitHub: [Habtamu-Tilahun](https://github.com/Habtamu-Tilahun)
- Portfolio: [habtamu.vercel.app](https://habtamu.vercel.app)
- LinkedIn: [Habtamu Tilahun Mekonnen](https://www.linkedin.com/in/habtamu-tilahun-mekonnen/)

---

*Developed as a medical imaging software and visualization project.*