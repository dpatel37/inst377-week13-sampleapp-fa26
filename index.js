const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const { isValidStateAbbreviation } = require('usa-state-validator');
const dotenv = require('dotenv');
const { status } = require('express/lib/response');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl= process.env.SUPABASE_URL;
const supabaseKey= process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/index.html', { root: __dirname });
});

app.get('/api/jobs', async (req, res) => {
  console.log('Attempting to fetch jobs from Arbeitnow API');

  const response = await fetch('https://www.arbeitnow.com/api/job-board-api');
  const data = await response.json();

  res.json(data.data || []);
});

app.get('/api/saved-jobs', async (req, res) => {
  console.log('Attempting get all Saved Jobs');

  const { data, error } = await supabase.from('jobs').select().order('id', {ascending: false});

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    res.json(data);
  }
});

app.post('/api/saved-jobs', async (req, res) => {
  console.log('Attempting to add Saved Job');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  var jobSlug = req.body.job_slug;
  var jobTitle = req.body.job_title;
  var companyName = req.body.company_name;
  var location = req.body.location;
  var status = req.body.status;
  var jobUrl = req.body.job_url;

  const { data, error } = await supabase
    .from('jobs')
    .insert([
      {
        job_slug: jobSlug,
        job_title: jobTitle,
        company_name: companyName,
        location: location,
        status: status,
        job_url: jobUrl,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
