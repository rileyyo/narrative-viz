//function that parses each row of the passed in dataset (d)
//returns an object with attributes that correspond with the columns of the dataset
function parseRow(d) {
  return {
    work_year: +d.work_year,
    experience_level: d.experience_level,
    employment_type: d.employment_type,
    job_title: d.job_title,
    salary_in_usd: +d.salary_in_usd,
    employee_residence: d.employee_residence,
    remote_ratio: +d.remote_ratio,
    company_location: d.company_location,
    company_size: d.company_size,
  };
}

// margins for scenes
const MARGIN = { top: 20, right: 150, bottom: 50, left: 120 };
const WIDTH = 900 - MARGIN.left - MARGIN.right;
const HEIGHT = 380 - MARGIN.top - MARGIN.bottom;

const X_MAX = 200000;

const LEVEL_ORDER = ['EN', 'MI', 'SE', 'EX'];
const LEVEL_LABELS = {
  EN: 'Entry-level',
  MI: 'Mid-level',
  SE: 'Senior',
  EX: 'Executive',
};

const fmtSalary = d3.format('$,.0f'); // 161000 -> "$161,000"
const fmtAxis = d3.format('$.2s'); // 150000 -> "$150k"
const fmtCount = d3.format(','); // 87491  -> "87,491"

function medianByKey(data, keyFn) {
  return Array.from(
    d3.rollup(
      data,
      (v) => ({
        median: d3.median(v, (d) => d.salary_in_usd),
        count: v.length,
      }),
      keyFn,
    ),
    ([key, stats]) => ({ key: key, median: stats.median, count: stats.count }),
  );
}

function drawScene(container, rows, labelFor) {
  container.selectAll('*').remove();

  const y = d3
    .scaleBand()
    .domain(rows.map((d) => d.key))
    .range([0, HEIGHT])
    .padding(0.28);

  const x = d3.scaleLinear().domain([0, X_MAX]).range([0, WIDTH]);

  container
    .append('g')
    .attr('class', 'axis x-axis')
    .attr('transform', 'translate(0,' + HEIGHT + ')')
    .call(d3.axisBottom(x).ticks(6).tickFormat(fmtAxis).tickSize(-HEIGHT));

  container
    .append('g')
    .attr('class', 'axis y-axis')
    .call(d3.axisLeft(y).tickFormat(labelFor).tickSize(0));

  container
    .selectAll('.bar')
    .data(rows, (d) => d.key)
    .join('rect')
    .attr('class', 'bar')
    .attr('x', 0)
    .attr('y', (d) => y(d.key))
    .attr('height', y.bandwidth())
    .attr('width', (d) => x(d.median));

  container
    .selectAll('.value-label')
    .data(rows, (d) => d.key)
    .join('text')
    .attr('class', 'value-label')
    .attr('x', (d) => x(d.median) + 8)
    .attr('y', (d) => y(d.key) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .text((d) => fmtSalary(d.median));

  container
    .selectAll('.count-label')
    .data(rows, (d) => d.key)
    .join('text')
    .attr('class', 'count-label')
    .attr('x', 10)
    .attr('y', (d) => y(d.key) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .text((d) => 'n = ' + fmtCount(d.count));
}

d3.csv('data/salaries.csv', parseRow).then(function (data) {
  console.log('Rows loaded:', data.length);

  const svg = d3
    .select('#chart')
    .append('svg')
    .attr('width', WIDTH + MARGIN.left + MARGIN.right)
    .attr('height', HEIGHT + MARGIN.top + MARGIN.bottom);

  const g = svg
    .append('g')
    .attr('transform', 'translate(' + MARGIN.left + ',' + MARGIN.top + ')');

  const scene1Data = medianByKey(data, (d) => d.experience_level).sort(
    (a, b) => LEVEL_ORDER.indexOf(a.key) - LEVEL_ORDER.indexOf(b.key),
  );

  console.log('Scene 1 data:', scene1Data);

  drawScene(g, scene1Data, (d) => LEVEL_LABELS[d]);
});
