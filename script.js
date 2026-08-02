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
var MARGIN = { top: 60, right: 280, bottom: 50, left: 170 };
var SVG_W = 1100;
var WIDTH = SVG_W - MARGIN.left - MARGIN.right;
var HEIGHT = 340;

var X_MAX = 225000;

// labels and titles
var LEVEL_ORDER = ['EN', 'MI', 'SE', 'EX'];
var LEVEL_LABELS = {
  EN: 'Entry-level',
  MI: 'Mid-level',
  SE: 'Senior',
  EX: 'Executive',
};
var LEVEL_SHORT = {
  EN: 'entry-level',
  MI: 'mid-level',
  SE: 'senior',
  EX: 'executive',
};
var EXCLUDED_TITLES = [
  'Engineer',
  'Analyst',
  'Manager'
];
var N_TITLES = 6;

// data formatting
var fmtSalary = d3.format('$,.0f'); // 161000 -> "$161,000"
var fmtAxis = d3.format('$.2s'); // 150000 -> "$150k"
var fmtCount = d3.format(','); // 87491  -> "87,491"
var fmtMult = d3.format('.2f');

// scene navigation
var currentScene = 0; // 0, 1, 2
var selectedLevel = 'SE'; // EN, MI, SE, EX. for scenes 2 and 3.
var allData = null;

const PANEL_X = WIDTH + 40;
const REMOTE_LABELS = { 0: 'Onsite', 50: 'Hybrid', 100: 'Fully remote' };

function medianByKey(rows, keyFn) {
  var grouped = d3.rollup(
    rows,
    function (v) {
      return {
        median: d3.median(v, function (d) {
          return d.salary_in_usd;
        }),
        count: v.length,
      };
    },
    keyFn,
  );

  var out = [];
  grouped.forEach(function (stats, key) {
    out.push({ key: key, median: stats.median, count: stats.count });
  });
  return out;
}

// builds scene 1
function buildScene1(level) {
  const rows = medianByKey(allData, function (d) {
    return d.experience_level;
  });

  rows.sort(function (a, b) {
    return LEVEL_ORDER.indexOf(a.key) - LEVEL_ORDER.indexOf(b.key);
  });

  const en = rows.find(function (d) {
    return d.key === 'EN';
  });
  const ex = rows.find(function (d) {
    return d.key === 'EX';
  });
  const mult = ex.median / en.median;

  return {
    rows: rows,
    labelFor: function (k) {
      return LEVEL_LABELS[k];
    },
    title: '1. Seniority moves pay by roughly 2x',
    subtitle: 'Median salary by experience level',
    usesLevel: false,
    annotation: {
      anchorKey: 'EX',
      highlight: ['EN', 'EX'],
      headline: 'Entry to executive: ' + fmtMult(mult) + '\u00D7',
      body: [
        'Executive roles pay ' + fmtSalary(ex.median - en.median) + ' more',
        'than entry-level. Note the record counts:',
        'most of this dataset sits at mid and',
        'senior level.',
      ],
    },
  };
}

// builds scene 2
function buildScene2(level) {
  const atLevel = allData.filter(function (d) {
    return (
      d.experience_level === level &&
      EXCLUDED_TITLES.indexOf(d.job_title) === -1
    );
  });

  // What share of the whole dataset sits at this experience level.
  // Shown in the subtitle so the viewer knows how representative
  // the current view is.
  const levelShare =
    (allData.filter(function (d) {
      return d.experience_level === level;
    }).length /
      allData.length) *
    100;

  const rows = medianByKey(atLevel, function (d) {
    return d.job_title;
  });

  // Keep the most common titles at this level, then order by pay.
  rows.sort(function (a, b) {
    return b.count - a.count;
  });
  const kept = rows.slice(0, N_TITLES);
  kept.sort(function (a, b) {
    return b.median - a.median;
  });

  const top = kept[0];
  const bot = kept[kept.length - 1];
  const mult = top.median / bot.median;

  return {
    rows: kept,
    labelFor: function (k) {
      return k;
    },
    title: '2. Job title moves it by about as much',
    subtitle:
      'Median salary by role, ' +
      LEVEL_SHORT[level] +
      ' only. ' +
      'This level holds ' +
      d3.format('.0f')(levelShare) +
      '% of all records.',
    usesLevel: true,
    annotation: {
      anchorKey: bot.key,
      highlight: [top.key, bot.key],
      headline: 'Top to bottom: ' + fmtMult(mult) + '\u00D7',
      body: [
        'A ' + fmtSalary(top.median - bot.median) + ' gap between roles',
        'at the same seniority. The spread is',
        'comparable to the seniority gap in',
        'the previous scene.',
      ],
    },
  };
}

// builds scene 3
function buildScene3(level) {
  const atLevel = allData.filter(function (d) {
    return d.experience_level === level;
  });

  const rows = medianByKey(atLevel, function (d) {
    return d.remote_ratio;
  });

  // Onsite and fully remote sit next to each other so the comparison
  // that matters is between adjacent bars. Hybrid is placed last.
  const REMOTE_ORDER = [0, 100, 50];
  rows.sort(function (a, b) {
    return REMOTE_ORDER.indexOf(a.key) - REMOTE_ORDER.indexOf(b.key);
  });

  const onsite = rows.find(function (d) {
    return d.key === 0;
  });
  const remote = rows.find(function (d) {
    return d.key === 100;
  });
  const hybrid = rows.find(function (d) {
    return d.key === 50;
  });

  const diff = Math.abs(onsite.median - remote.median);
  const pct = (diff / Math.max(onsite.median, remote.median)) * 100;

  return {
    rows: rows,
    labelFor: function (k) {
      return REMOTE_LABELS[k];
    },
    title: '3. Remote work does not really cost you',
    subtitle:
      'Median salary by work arrangement, ' +
      LEVEL_SHORT[level] +
      ' only. Hybrid is shown for completeness but rests on very few records.',
    usesLevel: true,
    annotation: {
      anchorKey: 100,
      highlight: [0, 100],
      headline: 'A gap of ' + d3.format('.1f')(pct) + '%',
      body: [
        'Onsite and fully remote differ by only',
        fmtSalary(diff) + ' at this level, far less than',
        'the gaps in the two previous scenes.',
        'Hybrid (n = ' + fmtCount(hybrid.count) + ') is too thin to draw',
        'insight from.',
      ],
    },
  };
}

var SCENE_BUILDERS = [buildScene1, buildScene2, buildScene3];

function barClass(d, cfg) {
  if (cfg.annotation.highlight.indexOf(d.key) !== -1) {
    return 'bar bar-highlight';
  }
  return 'bar bar-muted';
}

function addAnnotation(container, cfg, x, y) {
  var target = cfg.rows.find(function (d) {
    return d.key === cfg.annotation.anchorKey;
  });
  if (!target) {
    return;
  }

  var ax = x(target.median);
  var ay = y(target.key) + y.bandwidth() / 2;

  // Keep the text block on screen no matter which bar it points at.
  var textY = Math.max(20, Math.min(HEIGHT - 90, ay - 20));

  var a = container.append('g').attr('class', 'annotation');

  a.append('line')
    .attr('class', 'annotation-connector')
    .attr('x1', ax)
    .attr('y1', ay)
    .attr('x2', PANEL_X - 10)
    .attr('y2', textY);

  a.append('circle')
    .attr('class', 'annotation-dot')
    .attr('cx', ax)
    .attr('cy', ay)
    .attr('r', 4);

  a.append('text')
    .attr('class', 'annotation-headline')
    .attr('x', PANEL_X)
    .attr('y', textY)
    .text(cfg.annotation.headline);

  var body = a
    .append('text')
    .attr('class', 'annotation-body')
    .attr('x', PANEL_X)
    .attr('y', textY);

  cfg.annotation.body.forEach(function (line, i) {
    body
      .append('tspan')
      .attr('x', PANEL_X)
      .attr('dy', i === 0 ? 22 : 16)
      .text(line);
  });
}

function drawScene(container, cfg) {
  container.selectAll('*').remove();

  var y = d3
    .scaleBand()
    .domain(
      cfg.rows.map(function (d) {
        return d.key;
      }),
    )
    .range([0, HEIGHT])
    .padding(0.28);

  var x = d3.scaleLinear().domain([0, X_MAX]).range([0, WIDTH]);

  container
    .append('text')
    .attr('class', 'scene-title')
    .attr('x', 0)
    .attr('y', -34)
    .text(cfg.title);

  container
    .append('text')
    .attr('class', 'scene-subtitle')
    .attr('x', 0)
    .attr('y', -14)
    .text(cfg.subtitle);

  container
    .append('g')
    .attr('class', 'axis x-axis')
    .attr('transform', 'translate(0,' + HEIGHT + ')')
    .call(d3.axisBottom(x).ticks(6).tickFormat(fmtAxis).tickSize(-HEIGHT));

  container
    .append('g')
    .attr('class', 'axis y-axis')
    .call(d3.axisLeft(y).tickFormat(cfg.labelFor).tickSize(0));

  container
    .selectAll('.bar')
    .data(cfg.rows)
    .enter()
    .append('rect')
    .attr('class', function (d) {
      return barClass(d, cfg);
    })
    .attr('x', 0)
    .attr('y', function (d) {
      return y(d.key);
    })
    .attr('height', y.bandwidth())
    .attr('width', function (d) {
      return x(d.median);
    })
    .on('mouseover', function (event, d) {
      showTooltip(event, d, cfg);
    })
    .on('mousemove', function (event, d) {
      moveTooltip(event);
    })
    .on('mouseout', function (event, d) {
      hideTooltip();
    });

  container
    .selectAll('.value-label')
    .data(cfg.rows)
    .enter()
    .append('text')
    .attr('class', 'value-label')
    .attr('x', function (d) {
      return x(d.median) + 8;
    })
    .attr('y', function (d) {
      return y(d.key) + y.bandwidth() / 2;
    })
    .attr('dy', '0.35em')
    .text(function (d) {
      return fmtSalary(d.median);
    });

  container
    .selectAll('.count-label')
    .data(cfg.rows)
    .enter()
    .append('text')
    .attr('class', 'count-label')
    .attr('x', 10)
    .attr('y', function (d) {
      return y(d.key) + y.bandwidth() / 2;
    })
    .attr('dy', '0.35em')
    .text(function (d) {
      return 'n = ' + fmtCount(d.count);
    });

  addAnnotation(container, cfg, x, y);
}

function showTooltip(event, d, cfg) {
  d3.select('#tooltip')
    .style('display', 'block')
    .html(
      '<strong>' +
        cfg.labelFor(d.key) +
        '</strong><br>' +
        'Median: ' +
        fmtSalary(d.median) +
        '<br>' +
        'Records: ' +
        fmtCount(d.count),
    );
  moveTooltip(event);
}

function moveTooltip(event) {
  d3.select('#tooltip')
    .style('left', event.pageX + 14 + 'px')
    .style('top', event.pageY - 10 + 'px');
}

function hideTooltip() {
  d3.select('#tooltip').style('display', 'none');
}

function renderScene() {
  var cfg = SCENE_BUILDERS[currentScene](selectedLevel);

  drawScene(d3.select('#plot'), cfg);

  d3.select('#scene-indicator').text(
    'Scene ' + (currentScene + 1) + ' of ' + SCENE_BUILDERS.length,
  );

  d3.select('#btn-back').attr('disabled', currentScene === 0 ? 'true' : null);
  d3.select('#btn-next').attr(
    'disabled',
    currentScene === SCENE_BUILDERS.length - 1 ? 'true' : null,
  );

  d3.select('#level-control').style('opacity', cfg.usesLevel ? 1 : 0.35);

  d3.selectAll('.level-btn')
    .attr('disabled', cfg.usesLevel ? null : 'true')
    .classed('active', function () {
      return d3.select(this).attr('data-level') === selectedLevel;
    });

  d3.select('#hint').text(
    cfg.usesLevel
      ? 'Hover any bar for its median and record count. Use the buttons above to change experience level.'
      : 'Hover any bar for its median and record count.',
  );
}

d3.csv('data/salaries.csv', parseRow).then(function (data) {
  allData = data;

  var svg = d3
    .select('#chart')
    .append('svg')
    .attr('width', SVG_W)
    .attr('height', HEIGHT + MARGIN.top + MARGIN.bottom);

  svg
    .append('g')
    .attr('id', 'plot')
    .attr('transform', 'translate(' + MARGIN.left + ',' + MARGIN.top + ')');

  // TRIGGER: change currentScene, then re-render.
  d3.select('#btn-next').on('click', function () {
    if (currentScene < SCENE_BUILDERS.length - 1) {
      currentScene = currentScene + 1;
      renderScene();
    }
  });

  d3.select('#btn-back').on('click', function () {
    if (currentScene > 0) {
      currentScene = currentScene - 1;
      renderScene();
    }
  });

  // TRIGGER: change selectedLevel, then re-render.
  d3.selectAll('.level-btn').on('click', function () {
    selectedLevel = d3.select(this).attr('data-level');
    renderScene();
  });

  renderScene();
});
