import { rewardPoints } from '../data'

export function RewardChart() {
  return (
    <div className="reward-chart" role="img" aria-label="Quality and reward ranking comparison for six miners">
      <div className="chart-axis-label chart-axis-top">100</div>
      <div className="chart-axis-label chart-axis-middle">50</div>
      <div className="chart-axis-label chart-axis-bottom">0</div>
      <div className="chart-grid-line chart-grid-one" />
      <div className="chart-grid-line chart-grid-two" />
      <div className="chart-grid-line chart-grid-three" />
      <div className="chart-bars">
        {rewardPoints.map((point) => (
          <div className="chart-column" key={point.label}>
            <div className="bar-pair" title={`${point.label}: quality ${point.quality}, reward ${point.reward}`}>
              <span className="chart-bar chart-bar-quality" style={{ height: `${point.quality}%` }} />
              <span className="chart-bar chart-bar-reward" style={{ height: `${point.reward}%` }} />
            </div>
            <span>{point.label}</span>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        <span><i className="legend-dot legend-quality" /> Work quality</span>
        <span><i className="legend-dot legend-reward" /> Simulated reward</span>
      </div>
    </div>
  )
}
