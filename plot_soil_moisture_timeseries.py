"""
plot_soil_moisture_timeseries.py
----------------------------------
Author: Disha Yadav

Description:
Reads the CSV time series exported from the Sentinel-1 GEE script
(soil_moisture_sentinel1.js) and produces a time series plot of
relative soil moisture for a Lesser Himalayan forested catchment.

Usage:
    python plot_soil_moisture_timeseries.py SoilMoisture_TimeSeries_Sentinel1.csv

Dependencies:
    pandas, matplotlib
"""

import sys
import pandas as pd
import matplotlib.pyplot as plt


def load_data(csv_path):
    """Load soil moisture time series CSV exported from GEE."""
    df = pd.read_csv(csv_path)
    df['date'] = pd.to_datetime(df['date'])
    df = df.sort_values('date')
    df = df.dropna(subset=['soil_moisture_index'])
    return df


def plot_timeseries(df, output_path='soil_moisture_timeseries.png'):
    """Plot soil moisture index over time and save figure."""
    plt.figure(figsize=(10, 5))
    plt.plot(df['date'], df['soil_moisture_index'],
             marker='o', linewidth=1.2, markersize=3,
             color='steelblue', label='SAR-derived Soil Moisture Index')

    plt.title('Sentinel-1 SAR-derived Relative Soil Moisture\nLesser Himalayan Forested Catchment')
    plt.xlabel('Date')
    plt.ylabel('Relative Soil Moisture Index (0-1)')
    plt.ylim(0, 1)
    plt.grid(alpha=0.3)
    plt.legend()
    plt.tight_layout()
    plt.savefig(output_path, dpi=150)
    print(f"Plot saved to {output_path}")


def compute_monthly_stats(df):
    """Compute monthly mean soil moisture for seasonal analysis."""
    df['month'] = df['date'].dt.to_period('M')
    monthly = df.groupby('month')['soil_moisture_index'].agg(['mean', 'std', 'count'])
    return monthly


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python plot_soil_moisture_timeseries.py <csv_path>")
        sys.exit(1)

    csv_path = sys.argv[1]
    data = load_data(csv_path)

    print(f"Loaded {len(data)} observations from {data['date'].min().date()} to {data['date'].max().date()}")

    plot_timeseries(data)

    monthly_stats = compute_monthly_stats(data)
    print("\nMonthly Soil Moisture Statistics:")
    print(monthly_stats)

    monthly_stats.to_csv('monthly_soil_moisture_stats.csv')
    print("\nMonthly statistics saved to monthly_soil_moisture_stats.csv")
