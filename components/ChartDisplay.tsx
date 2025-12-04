import React, { useRef, useCallback, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement } from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { ChartData, TableData, ChartDataset, ChartType } from '../types';
import Button from './Button';
import { CHART_COLORS } from '../constants';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement);

interface ChartDisplayProps {
  data: ChartData | TableData;
}

const ChartDisplay: React.FC<ChartDisplayProps> = ({ data }) => {
  const chartRef = useRef<any>(null); // Ref for Chart.js instance

  const downloadChart = useCallback(() => {
    if (chartRef.current && data.type !== 'table') {
      const chartInstance = chartRef.current.chartInstance || chartRef.current; // For react-chartjs-2 v3+ and v4+
      if (chartInstance) {
        const image = chartInstance.toBase64Image('image/png', 1);
        const a = document.createElement('a');
        a.href = image;
        a.download = `${data.title.replace(/ /g, '_') || 'chart'}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    }
  }, [data]);

  const renderChart = useCallback(() => {
    if (data.type === 'table') {
      const tableData = data as TableData;
      return (
        <div className="overflow-x-auto border border-gray-200 dark:border-gray-600 rounded-lg">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-100 dark:bg-gray-700">
              <tr>
                {tableData.headers.map((header, index) => (
                  <th
                    key={index}
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {tableData.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    } else {
      const chartData = data as ChartData;
      const datasets = chartData.datasets.map((dataset: ChartDataset, index: number) => {
        const defaultBgColor = CHART_COLORS[index % CHART_COLORS.length];
        const defaultBorderColor = defaultBgColor;

        return {
          ...dataset,
          backgroundColor: dataset.backgroundColor || defaultBgColor,
          borderColor: dataset.borderColor || defaultBorderColor,
          borderWidth: dataset.borderWidth || 1,
        };
      });

      const chartJsData = {
        labels: chartData.labels,
        datasets: datasets,
      };

      // Determine if dark mode is active (simplified check, can be more robust)
      const isDarkMode = document.documentElement.classList.contains('dark');
      const textColor = isDarkMode ? 'rgb(209, 213, 219)' : 'rgb(55, 65, 81)'; // gray-300 or gray-700
      const gridColor = isDarkMode ? 'rgba(107, 114, 128, 0.3)' : 'rgba(209, 213, 219, 0.5)'; // gray-500/30 or gray-300/50
      const legendColor = isDarkMode ? 'rgb(156, 163, 175)' : 'rgb(75, 85, 99)'; // gray-400 or gray-600

      const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top' as const,
            labels: {
              color: legendColor,
            },
          },
          title: {
            display: true,
            text: chartData.title,
            color: textColor,
            font: {
              size: 20,
              weight: 'bold' as const,
            },
          },
          tooltip: {
            backgroundColor: isDarkMode ? 'rgba(31, 41, 55, 0.9)' : 'rgba(255, 255, 255, 0.9)', // dark:bg-gray-800 or bg-white
            titleColor: isDarkMode ? '#fff' : '#000',
            bodyColor: isDarkMode ? '#fff' : '#000',
            borderColor: isDarkMode ? 'rgb(75, 85, 99)' : 'rgb(209, 213, 219)',
            borderWidth: 1,
          },
        },
        scales: {
          x: {
            ticks: {
              color: legendColor, // x-axis labels
            },
            grid: {
              color: gridColor,
            },
            title: {
              display: false, // You can make this dynamic if labels are always on X
              color: textColor,
            },
          },
          y: {
            ticks: {
              color: legendColor, // y-axis labels
            },
            grid: {
              color: gridColor,
            },
            title: {
              display: false, // You can make this dynamic if needed
              color: textColor,
            },
          },
        },
      };
      
      // Override scale colors for pie chart as it doesn't have axes
      if (chartData.type === 'pie') {
        // @ts-ignore - Chart.js options typing allows for 'scales' to be optional for Pie charts
        options.scales = undefined;
      }

      switch (chartData.type) {
        case 'bar':
          return <Bar ref={chartRef} data={chartJsData} options={options} />;
        case 'line':
          return <Line ref={chartRef} data={chartJsData} options={options} />;
        case 'pie':
          return <Pie ref={chartRef} data={chartJsData} options={options} />;
        default:
          return <p className="text-red-500 dark:text-red-300">Unsupported chart type: {data.type}</p>;
      }
    }
  }, [data]);

  useEffect(() => {
    // This effect runs on component mount and when data changes.
    // If it's a chart, ensure the canvas size is correct for responsive rendering.
    if (chartRef.current && data.type !== 'table') {
      const chartInstance = chartRef.current.chartInstance || chartRef.current;
      if (chartInstance) {
        chartInstance.resize();
      }
    }
  }, [data]);

  return (
    <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg shadow-inner border border-gray-200 dark:border-gray-600 w-full">
      <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100 text-center">
        {data.title}
      </h3>
      <div className="relative h-[400px] sm:h-[450px] w-full"> {/* Fixed height for charts, responsive for tables */}
        {renderChart()}
      </div>
      {data.type !== 'table' && (
        <div className="mt-6 flex justify-end">
          <Button onClick={downloadChart} variant="secondary" size="md">
            Download Chart
          </Button>
        </div>
      )}
    </div>
  );
};

export default ChartDisplay;