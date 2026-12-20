var allJobs = [];
var jobSwiper = null;
var pipelinePieChart = null;

async function loadJobs() {
    var query = document.getElementById('searchInput').value.trim().toLowerCase();
    var heading = document.getElementById('jobsHeading');
   
   
    var response = await fetch("/api/jobs");
    var jobsFromApi = await response.json();
   
    if (query != "") {
        var filteredJobs = [];
        for (var i = 0; i < jobsFromApi.length; i++) {
            var job = jobsFromApi[i];
            var company = (job.company_name || "").toLowerCase();
            var title = (job.title || "").toLowerCase();
            var location = (job.location || "").toLowerCase();

            if (
                company.indexOf(query) != -1 ||
                title.indexOf(query) != -1 ||
                location.indexOf(query) != -1
            ) {
                filteredJobs.push(job);
            }
        }
        allJobs = filteredJobs;
        
        if (heading) {
            heading.innerHTML = "Searched Jobs";
        }
    } else {
        allJobs = jobsFromApi;
        
        if (heading) {
            heading.innerHTML = "Open Roles";
        }
    }

    renderJobsSwiper();
}

function renderJobsSwiper() {
    var container = document.getElementById("jobsContainer");
    container.innerHTML = "";

    if (allJobs.length == 0) {
        container.innerHTML = "<div class='swiper-slide'><p>No jobs were found</p></div>";
        return;
    }

    for (var i = 0; i < allJobs.length; i++) {
        var job = allJobs[i];
        var slide = document.createElement("div");
        slide.setAttribute("class", "swiper-slide");

        var selectId = "statusSelect_" + i;

        slide.innerHTML =
            "<div class='job_card'>" +
                "<p><b>Slug:</b> " + job.slug + "</p>" +
                "<p><b>Title:</b> " + job.title + "</p>" +
                "<p><b>Company:</b> " + job.company_name + "</p>" +
                "<p><b>Location:</b> " + job.location + "</p>" +
                "<p><b>URL:</b> <a href='" + job.url + "' target='_blank'>Open Job</a></p>" +
                "<label for='" + selectId + "'><b>Status:</b> </label>" +
                "<select id='" + selectId + "'>" +
                    "<option value='Saved'>Saved</option>" +
                    "<option value='Interview'>Interview</option>" +
                    "<option value='Applied'>Applied</option>" +
                "</select> " +
                "<button type='button' onclick='saveJob(" + i + ")'>Save to Pipeline</button>" +
            "</div>";

        container.appendChild(slide);
    }

    if (jobSwiper != null) {
        jobSwiper.destroy(true, true);
    }

    if (typeof Swiper != "undefined") {
        jobSwiper = new Swiper(".jobs_swiper", {
            loop: false,
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev"
            }
        });
    }
}

function searchJobs(){
    loadJobs();
}

function resetSearch(){
    document.getElementById("searchInput").value = "";
    loadJobs();
}

async function saveJob(index) {
    var job = allJobs[index];
    var statusValue = document.getElementById("statusSelect_" + index).value;

    var response = await fetch("/api/saved-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            job_slug: job.slug,
            job_title: job.title,
            company_name: job.company_name,
            location: job.location,
            status: statusValue,
            job_url: job.url
        })
    });

    if (response.ok) {
        loadSavedJobs();
    }
}

async function loadSavedJobs() {
    var response = await fetch("/api/saved-jobs");
    var savedJobs = await response.json();
    var tbody = document.getElementById("pipelineBody");
    tbody.innerHTML = "";

    var savedCount = 0;
    var interviewCount = 0;
    var appliedCount = 0;

    for (var i = 0; i < savedJobs.length; i++) {
        var item = savedJobs[i];
        var row = document.createElement("tr");

        row.innerHTML =
            "<td>" + item.job_slug + "</td>" +
            "<td>" + item.job_title + "</td>" +
            "<td>" + item.company_name + "</td>" +
            "<td>" + item.location + "</td>" +
            "<td>" + item.status + "</td>" +
            "<td><a href='" + item.job_url + "' target='_blank'>Link</a></td>";

        tbody.appendChild(row);

        if (item.status == "Saved") {
            savedCount = savedCount + 1;
        } else if (item.status == "Interview" || item.status == "Interviewing") {
            interviewCount = interviewCount + 1;
        } else if (item.status == "Applied") {
            appliedCount = appliedCount + 1;
        }
    }

    if (document.getElementById("savedCount")) {
        document.getElementById("savedCount").innerHTML = savedCount;
        document.getElementById("interviewCount").innerHTML = interviewCount;
        document.getElementById("appliedCount").innerHTML = appliedCount;
    }

    updatePipelinePieChart(savedCount, interviewCount, appliedCount);
}

function updatePipelinePieChart(savedCount, interviewCount, appliedCount) {
    var canvas = document.getElementById("pipelinePieChart");
    if (!canvas || typeof Chart == "undefined") {
        return;
    }

    if (pipelinePieChart != null) {
        pipelinePieChart.destroy();
    }

    var ctx = canvas.getContext("2d");
    pipelinePieChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["Saved", "Interview", "Applied"],
            datasets: [{
                data: [savedCount, interviewCount, appliedCount],
                backgroundColor: ["steelblue", "darkorange", "seagreen"]
            }]
        }
    });
}