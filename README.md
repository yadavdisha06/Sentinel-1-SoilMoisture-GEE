# Sentinel-1 SAR-based Soil Moisture Estimation

Remote sensing workflow for estimating relative soil moisture from Sentinel-1 SAR backscatter, developed for hydrological characterisation of a Lesser Himalayan forested catchment at the National Institute of Hydrology (NIH), Roorkee.

## Overview

Ground-based soil moisture monitoring networks are sparse in mountainous catchments, creating significant gaps for hydrological modelling and water resource assessment. This repository implements a SAR-based change-detection approach to estimate relative soil moisture from freely available Sentinel-1 imagery, providing spatially continuous soil moisture information where ground observations are limited.

## Method

The workflow follows a Wagner-style change detection approach:

1. **Sentinel-1 GRD collection** (VV polarisation, IW mode, descending orbit) is filtered for the area and period of interest in Google Earth Engine.
2. **Speckle filtering** is applied using a focal mean filter to reduce SAR speckle noise.
3. **Dry and wet reference backscatter** values are estimated per pixel using the 5th and 95th percentile of the VV time series.
4. **Relative soil moisture index** (0-1 scale) is computed for each acquisition date:

```
SM_index = (sigma0 - sigma0_dry) / (sigma0_wet - sigma0_dry)
```

5. The resulting index is exported as a time series CSV for further analysis.

## Repository Contents

| File | Description |
|---|---|
| `soil_moisture_sentinel1.js` | Google Earth Engine script (JavaScript API) for SAR processing and soil moisture index computation |
| `plot_soil_moisture_timeseries.py` | Python script for visualising and summarising the exported time series |

## How to Use

### 1. Run the GEE script

- Copy `soil_moisture_sentinel1.js` into the [Google Earth Engine Code Editor](https://code.earthengine.google.com/)
- Update the `aoi` geometry to your area of interest
- Update `startDate` and `endDate` for your analysis period
- Run the script and execute the export task from the **Tasks** tab
- Download the resulting CSV from Google Drive

### 2. Analyse the time series

```bash
pip install pandas matplotlib
python plot_soil_moisture_timeseries.py SoilMoisture_TimeSeries_Sentinel1.csv
```

This generates:
- `soil_moisture_timeseries.png` — time series plot
- `monthly_soil_moisture_stats.csv` — monthly mean, standard deviation, and observation count

## Applications

- Hydrological model calibration (SWAT, HEC-HMS) in data-scarce catchments
- Drought monitoring and early warning
- Validation of optical/microwave satellite soil moisture products
- Input for land surface data assimilation frameworks

## Data Sources

- **Sentinel-1 GRD**: Copernicus Open Access Hub (via Google Earth Engine `COPERNICUS/S1_GRD`)

## Author

**Disha Yadav**
Junior Research Fellow, National Institute of Hydrology, Roorkee, India
MTech Remote Sensing & GIS, Indian Institute of Remote Sensing (IIRS), ISRO

[LinkedIn](https://www.linkedin.com/in/disha2902) | yadavdisha702@gmail.com

## Related Publications

- *GEE Coupled MMF Model for Sediment Yield Assessment in a Himalayan Watershed.* RWC, 2026.
- *Land Surface Temperature Dynamics in a Lesser Himalayan Catchment.* IGWC, 2025.

## License

This code is shared for academic and research purposes.
