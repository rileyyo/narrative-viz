# What Actually Determines Pay in Data Careers

An interactive narrative visualization built with D3, examining which factors move compensation in data roles and which ones don't.
 
**Live:** https://rileyyo.github.io/narrative-viz/
 
Built as a course project for a data visualization class.
 
## The finding
 
Using 151,445 self-reported salary records from 2021 to 2025:
 
- **Seniority** moves median pay by 2.19x from entry level to executive
- **Job title** moves it by 1.66x at senior level, ranging from 1.66x to 2.30x depending on experience level
- **Work arrangement** moves it by 4.2%, meaning onsite and fully remote roles pay about the same
The third result is the interesting one. A common assumption is that fully remote roles carry a compensation penalty, and at this sample size that penalty does not appear.
 
## Structure
 
The visualization follows an interactive slideshow structure with three scenes. Navigation moves between scenes, and within the second and third scenes the viewer can hold experience level constant to test whether the pattern holds across levels. Hovering any bar shows its median and record count.
 
## Data
 
Source: [ai-jobs.net salaries](https://github.com/foorilla/ai-jobs-net-salaries), public domain (CC0), collected via the survey at [aijobs.net/salaries](https://aijobs.net/salaries).
 
## Methodology notes
 
- **Generic job titles excluded** (Engineer, Analyst, Manager). These appear to be normalization artifacts from job postings rather than distinct roles.
- **Hybrid work arrangement excluded.** It holds 89 records at senior level against roughly 87,000 for the other two arrangements, which is too thin to compare against.
- **Medians are unadjusted for country of residence.** The dataset is heavily US-weighted, with roughly 92% of senior-level records reporting US residence, and US medians run about 1.53x higher than those reported elsewhere. Figures should be read as approximately a US picture rather than a global one.
- **Self-reported survey data.** Likely skews toward US-based, remote-friendly, and higher-paying roles.
Record counts are displayed on every bar in the visualization so any comparison can be assessed for reliability.
 
## Built with
 
D3 v7, no other libraries. Hosted on GitHub Pages.
