
import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  NgZone,
  ChangeDetectorRef
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Niivue } from '@niivue/niivue';

// Defines the metadata and display settings for each segmentation overlay.
interface Segmentation {
  name: string;
  label: string;
  color: string;
  colormap: string;
  volumeIndex: number;
  visible: boolean;
  opacity: number;
}

// Supported CT visualization modes.
type ViewerMode =
  | 'axial'
  | 'coronal'
  | 'sagittal'
  | 'multiplanar'
  | '3d';

@Component({
  selector: 'app-ct-viewer',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './ct-viewer.html',
  styleUrl: './ct-viewer.scss'
})
export class CtViewer implements AfterViewInit, OnDestroy {

  constructor(private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  // References to the NiiVue canvas and coordinate tooltip.
  @ViewChild('viewerCanvas')
  canvasRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('coordinateTooltip')
  coordinateTooltipRef!: ElementRef<HTMLDivElement>;

  private nv!: Niivue;

  // Current viewer mode and CT window settings.
  activeView: ViewerMode = 'multiplanar';
  windowWidth = 353;
  windowLevel = 49;

  private defaultWindowWidth = 353;
  private defaultWindowLevel = 49;

  // Tracks the currently selected CT window preset.
  activeWindowPreset:
  | 'soft-tissue'
  | 'lung'
  | 'bone'
  | 'brain'
  | null = null;

  // CT loading state and current file information.
  status = 'Waiting for CT scan';
  loading = false;
  loadedFile = '';

  // Segmentation overlays currently loaded in the viewer.
  segmentations: Segmentation[] = [];

  // Current crosshair position and maximum slice indices.
  slicePosition: [number, number, number] = [0, 0, 0];
  sliceMax: [number, number, number] = [0, 0, 0];

  // Current voxel and physical (world) coordinates.
  voxelX: number | null = null;
  voxelY: number | null = null;
  voxelZ: number | null = null;

  worldX: string = '--';
  worldY: string = '--';
  worldZ: string = '--';

  // Coordinate tooltip visibility and position.
  showCoordinateTooltip = false;
  tooltipX = 0;
  tooltipY = 0;

  private tooltipTimeout: ReturnType<typeof setTimeout> | null = null;
  private isViewerInteracting = false;

  // Track pointer interaction to prevent the tooltip from appearing initially.
  private onViewerInteraction = (): void => {
    this.isViewerInteracting = true;
  };

  private onViewerInteractionEnd = (): void => {
    this.isViewerInteracting = false;
  };

  private currentVoxelPosition: [number, number, number] = [0, 0, 0];

  // References to the collapsible sidebar sections.
  @ViewChild('studyDetails')
  studyDetails!: ElementRef<HTMLDetailsElement>;

  @ViewChild('segmentationDetails')
  segmentationDetails!: ElementRef<HTMLDetailsElement>;

  // Defines the supported anatomical masks, their labels, and display colors.
  private readonly organDefinitions = [
    { name: 'aorta.nii.gz', label: 'Aorta', color: '#ef4444', rgb: [239, 68, 68] },
    { name: 'gall_bladder.nii.gz', label: 'Gallbladder', color: '#22c55e', rgb: [34, 197, 94] },
    { name: 'kidney_left.nii.gz', label: 'Left kidney', color: '#3b82f6', rgb: [59, 130, 246] },
    { name: 'kidney_right.nii.gz', label: 'Right kidney', color: '#06b6d4', rgb: [6, 182, 212] },
    { name: 'liver.nii.gz', label: 'Liver', color: '#f59e0b', rgb: [245, 158, 11] },
    { name: 'pancreas.nii.gz', label: 'Pancreas', color: '#a855f7', rgb: [168, 85, 247] },
    { name: 'postcava.nii.gz', label: 'Inferior vena cava', color: '#ec4899', rgb: [236, 72, 153] },
    { name: 'spleen.nii.gz', label: 'Spleen', color: '#14b8a6', rgb: [20, 184, 166] },
    { name: 'stomach.nii.gz', label: 'Stomach', color: '#e879f9', rgb: [232, 121, 249] }
  ] as const;

  // Normalize NIfTI filenames so .nii and .nii.gz files can be matched consistently.
  private normalizeNiftiFilename(filename: string): string {
    return filename.toLowerCase().replace(/\.nii(?:\.gz)?$/i, '');
  }

  // Initialize NiiVue and register viewer interaction and location-change handlers.
  async ngAfterViewInit(): Promise<void> {
    this.nv = new Niivue();

    // Keep multiplanar mode limited to the three anatomical views.
    this.nv.opts.multiplanarShowRender = 0;

    await this.nv.attachToCanvas(this.canvasRef.nativeElement);
    this.initializeSidebarSections();

    const canvas = this.canvasRef.nativeElement;

    // Track pointer interaction for coordinate tooltip display.
    canvas.addEventListener('pointerdown', this.onViewerInteraction, true);
    canvas.addEventListener('pointermove', this.onViewerInteraction, true);
    canvas.addEventListener('pointerup', this.onViewerInteractionEnd, true);
    canvas.addEventListener('pointerleave', this.onViewerInteractionEnd, true);

    // Update coordinate readouts and synchronized slice controls when the crosshair moves.
    this.nv.onLocationChange = (location: unknown) => {
      if (!location || typeof location !== 'object') {
        return;
      }

      const data = location as {
        vox?: number[];
        mm?: number[];
        xy?: number[];
      };

      const vox = data.vox;
      const mm = data.mm;
      const xy = data.xy;

      if (!vox || vox.length < 3 || !mm || mm.length < 3) {
        return;
      }

      this.ngZone.run(() => {
        // Update voxel coordinates
        this.voxelX = vox[0];
        this.voxelY = vox[1];
        this.voxelZ = vox[2];

        // Update physical coordinates in millimeters.
        this.worldX = mm[0].toFixed(2);
        this.worldY = mm[1].toFixed(2);
        this.worldZ = mm[2].toFixed(2);

        // Synchronize the slice navigation controls with the crosshair.
        this.currentVoxelPosition = [
          vox[0],
          vox[1],
          vox[2]
        ];

        this.slicePosition = [
          Math.round(vox[0]),
          Math.round(vox[1]),
          Math.round(vox[2])
        ];

        // Display the tooltip only during actual pointer interaction.
        if (
          this.isViewerInteracting &&
          xy &&
          xy.length >= 2 &&
          Number.isFinite(xy[0]) &&
          Number.isFinite(xy[1])
        ) {
          this.showCoordinateTooltip = true;

          requestAnimationFrame(() => {
            this.positionCoordinateTooltip(xy[0], xy[1]);
          });

          // Restart the timeout whenever the crosshair moves.
          if (this.tooltipTimeout !== null) {
            clearTimeout(this.tooltipTimeout);
          }

          this.tooltipTimeout = setTimeout(() => {
            this.ngZone.run(() => {
              this.showCoordinateTooltip = false;
              this.tooltipTimeout = null;
              this.cdr.detectChanges();
            });
          }, 3000);
        }

        this.cdr.detectChanges();
      });
    };
  }

  // Clean up timers and pointer event listeners when the component is destroyed.
  ngOnDestroy(): void {
    // Clear the coordinate tooltip timeout.
    if (this.tooltipTimeout !== null) {
      clearTimeout(this.tooltipTimeout);
      this.tooltipTimeout = null;
    }

    // Remove all pointer event listeners from the viewer canvas.
    const canvas = this.canvasRef?.nativeElement;

    if (canvas) {
      canvas.removeEventListener(
        'pointerdown',
        this.onViewerInteraction,
        true
      );

      canvas.removeEventListener(
        'pointermove',
        this.onViewerInteraction,
        true
      );

      canvas.removeEventListener(
        'pointerup',
        this.onViewerInteractionEnd,
        true
      );

      canvas.removeEventListener(
        'pointerleave',
        this.onViewerInteractionEnd,
        true
      );
    }
  }

  // Position the coordinate tooltip next to the crosshair while keeping it inside the viewer.
  private positionCoordinateTooltip(
    pointerX: number,
    pointerY: number
  ): void {
    const canvas = this.canvasRef.nativeElement;
    const container = canvas.parentElement;
    const tooltip = this.coordinateTooltipRef?.nativeElement;

    if (!container || !tooltip) {
      return;
    }

    const canvasRect = canvas.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    // Convert canvas coordinates into container-relative coordinates.
    const scaleX = canvasRect.width / canvas.width;
    const scaleY = canvasRect.height / canvas.height;

    const x = pointerX * scaleX +
      (canvasRect.left - containerRect.left);

    const y = pointerY * scaleY +
      (canvasRect.top - containerRect.top);

    const tooltipWidth = tooltip.offsetWidth;
    const tooltipHeight = tooltip.offsetHeight;

    const margin = 8;
    const offset = 14;

    // Prefer positioning to the right of the crosshair.
    let left = x + offset;

    // Move to the left if there is insufficient space.
    if (left + tooltipWidth > container.clientWidth - margin) {
      left = x - tooltipWidth - offset;
    }

    // Keep the tooltip within the horizontal boundaries.
    left = Math.max(
      margin,
      Math.min(
        left,
        container.clientWidth - tooltipWidth - margin
      )
    );

    // Prefer positioning above the crosshair.
    let top = y - tooltipHeight - offset;

    // Move below if there is insufficient space.
    if (top < margin) {
      top = y + offset;
    }

    // Keep the tooltip within the vertical boundaries.
    top = Math.max(
      margin,
      Math.min(
        top,
        container.clientHeight - tooltipHeight - margin
      )
    );

    this.tooltipX = left;
    this.tooltipY = top;

    this.cdr.detectChanges();
  }

  // Initialize slice navigation limits using the loaded CT volume dimensions.
  private initializeSliceControls(): void {
    const volume = this.nv.volumes[0];

    const dimsRAS = (
      volume as unknown as { dimsRAS?: number[] }
    ).dimsRAS;

    if (!dimsRAS || dimsRAS.length < 4) {
      console.error('Could not read CT volume dimensions.');
      return;
    }

    this.sliceMax = [
      dimsRAS[1] - 1,
      dimsRAS[2] - 1,
      dimsRAS[3] - 1
    ];

    this.nv.moveCrosshairInVox(0, 0, 0);
  }

  // Move the crosshair when a slice navigation slider changes.
  onSliceSliderChange(
    axis: 0 | 1 | 2,
    event: Event
  ): void {
    const input = event.target as HTMLInputElement;
    const targetPosition = Number(input.value);

    const delta = targetPosition - this.currentVoxelPosition[axis];

    if (delta === 0) {
      return;
    }

    const movement: [number, number, number] = [0, 0, 0];
    movement[axis] = delta;

    this.nv.moveCrosshairInVox(
      movement[0],
      movement[1],
      movement[2]
    );
  }

  // Change the active CT visualization mode.
  setView(view: ViewerMode): void {
    if (!this.loadedFile) {
      this.status = 'Load a CT scan first.';
      return;
    }

    this.activeView = view;

    switch (view) {
      case 'axial':
        this.nv.setSliceType(this.nv.sliceTypeAxial);
        break;

      case 'coronal':
        this.nv.setSliceType(this.nv.sliceTypeCoronal);
        break;

      case 'sagittal':
        this.nv.setSliceType(this.nv.sliceTypeSagittal);
        break;

      case 'multiplanar':
        this.nv.setSliceType(this.nv.sliceTypeMultiplanar);
        break;

      case '3d':
        this.nv.setSliceType(this.nv.sliceTypeRender);
        break;
    }
  }

  // Set the initial sidebar state based on the viewport width.
  private initializeSidebarSections(): void {
    const isMobile = window.innerWidth <= 850;

    this.studyDetails.nativeElement.open = !isMobile;
    this.segmentationDetails.nativeElement.open = !isMobile;
  }

  // Prevent sidebar sections from collapsing on desktop screens.
  keepExpandedOnDesktop(event: MouseEvent): void {
    if (window.innerWidth > 850) {
      event.preventDefault();
    }
  }

  // Update sidebar expansion behavior when the viewport is resized.
  onSidebarResize(
  studyDetails: HTMLDetailsElement,
  segmentationDetails: HTMLDetailsElement
  ): void {
    const isMobile = window.innerWidth <= 850;

    studyDetails.open = !isMobile;
    segmentationDetails.open = !isMobile;
  }

  // Apply the current window width and level to the loaded CT volume.
  updateWindowLevel(): void {
    this.activeWindowPreset = null;
    if (!this.loadedFile || !this.nv.volumes.length) {
      return;
    }

    const ctVolume = this.nv.volumes[0];

    ctVolume.cal_min = this.windowLevel - this.windowWidth / 2;
    ctVolume.cal_max = this.windowLevel + this.windowWidth / 2;

    this.nv.updateGLVolume();
  }

  // Restore the default CT window settings.
  resetWindowLevel(): void {
    this.windowWidth = this.defaultWindowWidth;
    this.windowLevel = this.defaultWindowLevel;

    this.updateWindowLevel();
  }

  // Apply a predefined window width and level for a selected tissue type.
  applyWindowPreset(
    preset: 'soft-tissue' | 'lung' | 'bone' | 'brain'
  ): void {
    const presets = {
      'soft-tissue': { width: 400, level: 40 },
      lung: { width: 1500, level: -600 },
      bone: { width: 2000, level: 300 },
      brain: { width: 80, level: 40 }
    };

    const selected = presets[preset];

    this.windowWidth = selected.width;
    this.windowLevel = selected.level;

    this.updateWindowLevel();
    this.activeWindowPreset = preset;
  }

  // Load a CT volume from a selected NIfTI file.
  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    this.loading = true;
    this.status = 'Loading CT scan...';

    const fileUrl = URL.createObjectURL(file);

    try {
      await this.nv.loadVolumes([
        {
          url: fileUrl,
          name: file.name,
          colormap: 'gray'
        }
      ]);

      this.loadedFile = file.name;
      this.segmentations = [];

      this.activeView = 'multiplanar';
      this.nv.setSliceType(this.nv.sliceTypeMultiplanar);
      this.initializeSliceControls();
      this.status = 'CT scan loaded successfully';

    } catch (error) {
      console.error('NIfTI loading error:', error);
      this.status = 'Could not load the CT scan. Check the file format.';

    } finally {
        this.ngZone.run(() => {
          this.loading = false;
          this.cdr.detectChanges();
        });

        URL.revokeObjectURL(fileUrl);
        input.value = '';
    }
  }

  // Load the selected anatomical segmentation masks as overlays on the CT volume.
  async onSegmentationsSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    if (!files.length) return;

    if (!this.loadedFile) {
      this.status = 'Please load the CT scan first.';
      input.value = '';
      return;
    }

    if (this.segmentations.length > 0) {
      this.status = 'Segmentations are already loaded. Load a new CT scan to start again.';
      input.value = '';
      return;
    }

    this.loading = true;

    let loadedCount = 0;

    // Identify expected, selected, missing, and unrecognized mask files.
    const expectedNames = new Set(
      this.organDefinitions.map(organ =>
        this.normalizeNiftiFilename(organ.name)
      )
    );

    const selectedNames = new Set(
      files.map(file => this.normalizeNiftiFilename(file.name))
    );

    const missing = this.organDefinitions
      .filter(organ =>
        !selectedNames.has(this.normalizeNiftiFilename(organ.name))
      )
      .map(organ => organ.label);

    const unknown = files.filter(
      file => !expectedNames.has(this.normalizeNiftiFilename(file.name))
    );

    if (unknown.length) {
      console.warn(
        'Unrecognized files:',
        unknown.map(file => file.name)
      );
    }

    try {
      // Process each recognized mask using its predefined display settings.
      for (const organ of this.organDefinitions) {
        const file = files.find(
          item =>
            this.normalizeNiftiFilename(item.name) ===
            this.normalizeNiftiFilename(organ.name)
        );

        if (!file) continue;

        this.status = `Loading ${organ.label}...`;

        const [red, green, blue] = organ.rgb;
        
        const colormapName =
          `medview-${this.normalizeNiftiFilename(organ.name)}`;

        // Register a custom color map for this anatomical structure.
        this.nv.addColormap(colormapName, {
          R: [0, red],
          G: [0, green],
          B: [0, blue],
          A: [0, 255],
          I: [0, 255]
        });

        const fileUrl = URL.createObjectURL(file);

        try {
          // Append the mask as a new volume without replacing the CT scan.
          const volumeIndex = this.nv.volumes.length;

          await this.nv.addVolumeFromUrl({
            url: fileUrl,
            name: organ.label,
            colormap: colormapName,
            cal_min: 0.5,
            cal_max: 1,
            colorbarVisible: false
          });

          // Set the initial overlay opacity.
          this.nv.setOpacity(volumeIndex, 0.55);

          this.ngZone.run(() => {
            this.segmentations.push({
              name: organ.name,
              label: organ.label,
              color: organ.color,
              colormap: colormapName,
              volumeIndex,
              visible: true,
              opacity: 0.55
            });

            loadedCount++;
            this.cdr.detectChanges();
          });

        } finally {
          URL.revokeObjectURL(fileUrl);
        }
      }

      // Report successfully loaded masks and any missing files.
      this.ngZone.run(() => {
        this.status = missing.length
          ? `Loaded ${loadedCount} masks. Missing: ${missing.join(', ')}`
          : `Successfully loaded ${loadedCount} segmentations.`;

        this.cdr.detectChanges();
      });

    } catch (error) {
      console.error('Segmentation loading error:', error);

      this.status =
        `Loaded ${loadedCount} masks. An error occurred while loading another mask.`;
    } finally {
      this.ngZone.run(() => {
        this.loading = false;
        this.cdr.detectChanges();
      });
      input.value = '';
    }
  }

  // Toggle the visibility of an individual segmentation overlay.
  toggleSegmentation(segmentation: Segmentation): void {
    segmentation.visible = !segmentation.visible;

    this.nv.setOpacity(
      segmentation.volumeIndex,
      segmentation.visible ? segmentation.opacity : 0
    );
  }

  // Update the opacity of an individual segmentation overlay.
  changeOpacity(
    segmentation: Segmentation,
    event: Event
  ): void {
    const input = event.target as HTMLInputElement;

    segmentation.opacity = Number(input.value);

    this.nv.setOpacity(
      segmentation.volumeIndex,
      segmentation.visible ? segmentation.opacity : 0
    );
  }
}
