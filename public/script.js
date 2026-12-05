
console.log("CIMS Dashboard Loaded Successfully!");

// 1. Fetch Students
fetch('/api/students')
    .then(response => response.json())
    .then(students => {
        const studentList = document.getElementById('students-list');

        if (!studentList) return;

        studentList.innerHTML = '';

        students.forEach(student => {
            studentList.innerHTML += `
                <tr>
                    <td>${student.student_id}</td>
                    <td>${student.full_name}</td>
                    <td>${student.email}</td>
                    <td>${student.department}</td>
                    <td>${student.year_of_study}</td>
                </tr>
            `;
        });
    })
    .catch(error => console.log('Students Error:', error));


// 2. Fetch Dashboard Statistics
fetch('/api/dashboard-stats')
    .then(response => response.json())
    .then(data => {
        document.getElementById('total-students').textContent = data.totalStudents;
        document.getElementById('total-influencers').textContent = data.totalInfluencers;
        document.getElementById('total-accounts').textContent = data.totalAccounts;
        document.getElementById('active-campaigns').textContent = data.activeCampaigns;
    })
    .catch(error => console.log('Dashboard Error:', error));


// 3. Fetch Influencers
fetch('/api/influencers')
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to load influencers');
        }
        return response.json();
    })
    .then(influencers => {
        const influencerList = document.getElementById('influencers-list');

        if (!influencerList) return;

        influencerList.innerHTML = '';

        influencers.forEach(influencer => {
            influencerList.innerHTML += `
                <tr>
                    <td>${influencer.name}</td>
                    <td>${influencer.platform}</td>
                    <td>@${influencer.username}</td>
                    <td>
                        <a href="https://${influencer.url}" target="_blank">
                            View Profile
                        </a>
                    </td>
                    <td>${Number(influencer.followers).toLocaleString('en-IN')}</td>
                </tr>
            `;
        });
    })
    .catch(error => console.log('Influencers Error:', error));


// 4. Fetch Social Media Accounts
fetch('/api/social-accounts')
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to load social accounts');
        }
        return response.json();
    })
    .then(accounts => {
        const accountList = document.getElementById('social-accounts-list');

        if (!accountList) return;

        accountList.innerHTML = '';

        accounts.forEach(account => {
            accountList.innerHTML += `
                <tr>
                    <td>${account.student_name}</td>
                    <td>${account.platform}</td>
                    <td>@${account.username}</td>
                    <td>
                        <a href="https://${account.profile_url}" target="_blank">
                            View Profile
                        </a>
                    </td>
                    <td>${Number(account.followers).toLocaleString('en-IN')}</td>
                </tr>
            `;
        });
    })
    .catch(error => console.log('Social Accounts Error:', error));


// 5. Add Social Media Account
function addSocialAccount() {

    const student_id = document.getElementById('social-student-id').value;
    const platform = document.getElementById('social-platform').value;
    const username = document.getElementById('social-username').value;
    const profile_url = document.getElementById('social-url').value;
    const followers = document.getElementById('social-followers').value;

    if (!student_id || !platform || !username || !profile_url || followers === '') {
        alert("Please fill all social account details!");
        return;
    }

    fetch('/api/social-accounts', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            student_id,
            platform,
            username,
            profile_url,
            followers
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert("Social Media Account added successfully!");
            location.reload();
        } else {
            alert(data.message || "Failed to add account.");
        }
    })
    .catch(error => {
        console.log("Add Social Account Error:", error);
        alert("Something went wrong!");
    });
}


// 6. Add Student
function addStudent() {

    const student = {
        full_name: document.getElementById('student-name').value,
        email: document.getElementById('student-email').value,
        department: document.getElementById('student-department').value,
        year_of_study: document.getElementById('student-year').value,
        phone: document.getElementById('student-phone').value
    };

    fetch('/api/students', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(student)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Student added successfully!');
            location.reload();
        } else {
            alert(data.message);
        }
    })
    .catch(error => alert('Error: ' + error.message));
}


// 7. Fetch Campaigns
fetch('/api/campaigns')
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to load campaigns');
        }
        return response.json();
    })
    .then(campaigns => {
        const campaignList = document.getElementById('campaigns-list');

        if (!campaignList) return;

        campaignList.innerHTML = '';

        campaigns.forEach(campaign => {
            campaignList.innerHTML += `
                <tr>
                    <td>${campaign.campaign_id}</td>
                    <td>${campaign.campaign_name}</td>
                    <td>${campaign.objective}</td>
                    <td>${new Date(campaign.start_date).toLocaleDateString('en-IN')}</td>
                    <td>${new Date(campaign.end_date).toLocaleDateString('en-IN')}</td>
                    <td>${campaign.status}</td>
                </tr>
            `;
        });
    })
    .catch(error => console.log('Campaigns Error:', error));


// 8. Add Campaign
function addCampaign() {

    const club_id = document.getElementById('campaign-club').value;
    const campaign_name = document.getElementById('campaign-name').value;
    const objective = document.getElementById('campaign-objective').value;
    const start_date = document.getElementById('campaign-start').value;
    const end_date = document.getElementById('campaign-end').value;
    const status = document.getElementById('campaign-status').value;

    if (!club_id || !campaign_name || !objective || !start_date || !end_date) {
        alert("Please fill all campaign details!");
        return;
    }

    fetch('/api/campaigns', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            club_id,
            campaign_name,
            objective,
            start_date,
            end_date,
            status
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert("Campaign added successfully!");
            location.reload();
        } else {
            alert(data.message || "Failed to add campaign.");
        }
    })
    .catch(error => {
        console.log("Add Campaign Error:", error);
        alert("Something went wrong!");
    });
}


// 9. Fetch Reports & Analytics
fetch('/api/reports')
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to load reports');
        }
        return response.json();
    })
    .then(data => {
        console.log("Reports Data:", data);

        document.getElementById('report-campaigns').textContent =
            data.totalCampaigns;

        document.getElementById('report-students').textContent =
            data.totalStudents;

        document.getElementById('report-accounts').textContent =
            data.totalAccounts;

        const platformList = document.getElementById('platform-stats');

        platformList.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Platform</th>
                        <th>Total Accounts</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.platformStats.map(item => `
                        <tr>
                            <td>${item.platform}</td>
                            <td>${item.totalAccounts}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    })
    .catch(error => console.log('Reports Error:', error));  

    // Load students in Influencer dropdown
fetch('/api/students')
    .then(response => response.json())
    .then(students => {
        const dropdown = document.getElementById('influencer-student');

        if (!dropdown) return;

        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.student_id;
            option.textContent = student.full_name;
            dropdown.appendChild(option);
        });
    })
    .catch(error => console.log("Influencer Dropdown Error:", error));

    // Add Influencer
function addInfluencer() {

    const student_id = document.getElementById('influencer-student').value;
    const platform = document.getElementById('influencer-platform').value;
    const username = document.getElementById('influencer-username').value;
    const profile_url = document.getElementById('influencer-url').value;
    const followers = document.getElementById('influencer-followers').value;

    if (!student_id || !platform || !username || !profile_url || followers === '') {
        alert("Please fill all fields!");
        return;
    }

    fetch('/api/influencers', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            student_id,
            platform,
            username,
            profile_url,
            followers
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert("Influencer added successfully!");
            location.reload();
        } else {
            alert(data.message || "Failed to add influencer.");
        }
    })
    .catch(error => {
        console.log("Add Influencer Error:", error);
        alert("Something went wrong!");
    });
}



// CIMS Single Page Navigation

const navLinks = document.querySelectorAll('.sidebar nav a');

const pageSections = {
    'Dashboard': [],
    'Students': ['students-section'],
    'Influencers': ['influencers-section'],
    'Social Media': ['social-section'],
    'Campaigns': ['campaigns-section'],
    'Reports': ['reports-section']
};

const welcomeBanner = document.querySelector('.welcome-banner');
const dashboardStats = document.querySelector('.main-content > .stats');
const allSections = [
    'students-section',
    'influencers-section',
    'social-section',
    'campaigns-section',
    'reports-section'
];

function showPage(pageName) {

    // Hide all sections
    allSections.forEach(id => {
        document.getElementById(id).classList.add('page-hidden');
    });

    // Hide dashboard overview
    welcomeBanner.classList.add('page-hidden');
    dashboardStats.classList.add('page-hidden');
    document.querySelector('.dashboard-charts').classList.add('page-hidden');

    // Show selected page
    if (pageName === 'Dashboard') {
        welcomeBanner.classList.remove('page-hidden');
        dashboardStats.classList.remove('page-hidden');
        document.querySelector('.dashboard-charts').classList.remove('page-hidden'); 
    } else {
        pageSections[pageName].forEach(id => {
            document.getElementById(id).classList.remove('page-hidden');
        });
    }

    // Update active sidebar tab
    navLinks.forEach(link => {
        link.classList.toggle(
            'active',
            link.textContent.trim().includes(pageName)
        );
    });

    // Update page heading
    document.querySelector('.topbar h1').textContent = pageName;
    document.querySelector('.breadcrumb').textContent =
        'Workspace / ' + pageName;

    // Go to top
    window.scrollTo(0, 0);
}

// Sidebar click events
navLinks.forEach(link => {
    link.addEventListener('click', function(event) {
        event.preventDefault();

        const pageName = this.textContent
            .replace(/[▦♙✦◎◈▤]/g, '')
            .trim();

        if (pageSections.hasOwnProperty(pageName)) {
            showPage(pageName);
        }
    });
});

// Open Dashboard first
showPage('Dashboard');  


// 10. Dashboard Charts

// Social Media Platform Chart
fetch('/api/reports')
    .then(response => response.json())
    .then(data => {

        const platformData = data.platformStats || [];

        new Chart(document.getElementById('platformChart'), {
            type: 'doughnut',
            data: {
                labels: platformData.map(item => item.platform),
                datasets: [{
                    data: platformData.map(item => Number(item.totalAccounts)),
                    backgroundColor: [
                        '#B9A5E8',
                        '#F5B8CF',
                        '#A8D8D8',
                        '#FFD59E',
                        '#AFC8F5'
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    })
    .catch(error => console.log('Platform Chart Error:', error));


// Campaign Status Chart
fetch('/api/campaigns')
    .then(response => response.json())
    .then(campaigns => {

        const statuses = ['Planned', 'Ongoing', 'Completed'];

        const campaignCounts = statuses.map(status =>
            campaigns.filter(campaign =>
                campaign.status?.toLowerCase() === status.toLowerCase()
            ).length
        );

        new Chart(document.getElementById('campaignChart'), {
            type: 'bar',
            data: {
                labels: statuses,
                datasets: [{
                    label: 'Number of Campaigns',
                    data: campaignCounts,
                    backgroundColor: [
                        '#B9A5E8',
                        '#A8D8D8',
                        '#F5B8CF'
                    ],
                    borderRadius: 8,
                    barThickness: 45
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });
    })
    .catch(error => console.log('Campaign Chart Error:', error));



    // Export Students to CSV
function exportStudentsCSV() {

    const table = document.querySelector('#students-section table');
    const rows = table.querySelectorAll('tr');

    let csv = [];

    rows.forEach(row => {
        const columns = row.querySelectorAll('th, td');

        const rowData = Array.from(columns).map(column => {
            return '"' + column.innerText.replace(/"/g, '""') + '"';
        });

        csv.push(rowData.join(','));
    });

    const csvContent = '\uFEFF' + csv.join('\n');

    const blob = new Blob([csvContent], {
        type: 'text/csv;charset=utf-8;'
    });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'CIMS_Students.csv';

    link.click();

    URL.revokeObjectURL(link.href);
}







