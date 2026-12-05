console.log("MY CIMS SERVER FILE IS RUNNING");
require('dotenv').config();

const express = require('express');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3001;
app.use((req, res, next) => {
    console.log("REQUEST RECEIVED:", req.method, req.url);
    next();
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static('public'));

// Home route
app.get('/', (req, res) => {
    res.send('College Influencer Management System');
});

// Get all students
app.get('/api/students', (req, res) => {
    db.query('SELECT * FROM Students', (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json(results);
    });
});



// Add New Student
app.post('/api/students', (req, res) => {
    console.log("ADD STUDENT ROUTE HIT");
    const { full_name, email, department, year_of_study, phone } = req.body;

    const sql = `
        INSERT INTO Students
        (full_name, email, department, year_of_study, phone)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [full_name, email, department, year_of_study, phone], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json({
            success: true,
            message: 'Student added successfully!',
            studentId: result.insertId
        });
    });
});

console.log("POST STUDENT ROUTE LOADED");



// Update Student
app.put('/api/students/:id', (req, res) => {
    const { full_name, email, department, year_of_study, phone } = req.body;
    const { id } = req.params;

    const sql = `
        UPDATE Students
        SET full_name = ?, email = ?, department = ?, year_of_study = ?, phone = ?
        WHERE student_id = ?
    `;

    db.query(sql, [full_name, email, department, year_of_study, phone, id], (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: err.message });
        }

        res.json({ success: true, message: 'Student updated successfully!' });
    });
});

// Delete Student
app.delete('/api/students/:id', (req, res) => {
    const { id } = req.params;

    db.query('DELETE FROM Students WHERE student_id = ?', [id], (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: err.message });
        }

        res.json({ success: true, message: 'Student deleted successfully!' });
    });
});


// Get All Influencers

app.get('/api/influencers', (req, res) => {
    console.log("INFLUENCERS ROUTE HIT");

    const sql = `
        SELECT
            s.student_id,
            s.full_name AS name,
            a.platform,
            a.username,
            a.profile_url AS url,
            a.followers
        FROM influencers i
        INNER JOIN Students s
            ON i.student_id = s.student_id
        LEFT JOIN Social_Media_Accounts a
            ON s.student_id = a.student_id
        ORDER BY a.followers DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json(results);
    });
});

// Add Influencer
app.post('/api/influencers', (req, res) => { 
    console.log("ADD INFLUENCER POST ROUTE HIT");

    const { student_id, platform, username, profile_url, followers } = req.body;

    if (!student_id || !platform || !username || !profile_url || followers === undefined || followers === '') {
        return res.status(400).json({
            success: false,
            message: "Please fill all fields!"
        });
    }

    const sql = `
        INSERT INTO influencers (student_id)
        VALUES (?)
    `;

    db.query(sql, [student_id], (err, result) => {

        if (err) {
            console.log("Add Influencer Error:", err);
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        const accountSql = `
            INSERT INTO social_media_accounts
            (student_id, platform, username, profile_url, followers)
            VALUES (?, ?, ?, ?, ?)
        `;

        db.query(accountSql, [
            student_id,
            platform,
            username,
            profile_url,
            followers
        ], (err2) => {

            if (err2) {
                console.log("Social Account Error:", err2);
                return res.status(500).json({
                    success: false,
                    message: err2.message
                });
            }

            res.json({
                success: true,
                message: "Influencer added successfully!"
            });
        });
    });
});


app.get('/api/social-accounts', (req, res) => {
    const sql = `
        SELECT
            s.full_name AS student_name,
            a.platform,
            a.username,
            a.profile_url,
            a.followers
        FROM Students s
        JOIN Social_Media_Accounts a
        ON s.student_id = a.student_id
        ORDER BY a.followers DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json(results);
    });
});

// Add New Social Media Account
app.post('/api/social-accounts', (req, res) => {

    const {
        student_id,
        platform,
        username,
        profile_url,
        followers
    } = req.body;

    const sql = `
        INSERT INTO Social_Media_Accounts
        (student_id, platform, username, profile_url, followers)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [student_id, platform, username, profile_url, followers],
        (err, result) => {
            if (err) {
                console.log("Add Social Account Error:", err);
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Social Media Account added successfully!",
                accountId: result.insertId
            });
        }
    );
});

 


// Dashboard Statistics API  
app.get('/api/dashboard-stats', (req, res) => {
    const queries = [
        'SELECT COUNT(*) AS totalStudents FROM Students',
        'SELECT COUNT(DISTINCT student_id) AS totalInfluencers FROM Social_Media_Accounts',
        'SELECT COUNT(*) AS totalAccounts FROM Social_Media_Accounts',
        "SELECT COUNT(*) AS activeCampaigns FROM Campaigns WHERE status = 'Active'"
    ];

    Promise.all(
        queries.map(query =>
            new Promise((resolve, reject) => {
                db.query(query, (err, result) => {
                    if (err) reject(err);
                    else resolve(result[0]);
                });
            })
        )
    )
    .then(results => {
        res.json({
            totalStudents: results[0].totalStudents,
            totalInfluencers: results[1].totalInfluencers,
            totalAccounts: results[2].totalAccounts,
            activeCampaigns: results[3].activeCampaigns
        });
    })
    .catch(err => {
        res.status(500).json({ message: err.message });
    });
});


app.get('/api/campaigns', (req, res) => {
    const sql = `
        SELECT *
        FROM Campaigns
        ORDER BY campaign_id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log("Campaign Error:", err);
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json(results);
    });
});

// Add New Campaign

app.post('/api/campaigns', (req, res) => {

    const {
        club_id,
        campaign_name,
        objective,
        start_date,
        end_date,
        status
    } = req.body;

    console.log("CAMPAIGN BODY:", req.body);
    const sql = `
        INSERT INTO Campaigns
        (club_id, campaign_name, objective, start_date, end_date, status)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [club_id, campaign_name, objective, start_date, end_date, status],
        (err, result) => {
            if (err) {
                console.log("Add Campaign Error:", err);
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Campaign added successfully!",
                campaignId: result.insertId
            });
        }
    );
});


// Reports & Analytics API
console.log("BEFORE REPORTS ROUTE");
app.get('/api/reports', (req, res) => {
    console.log("REPORTS API HIT");
    const queries = [
        'SELECT COUNT(*) AS totalCampaigns FROM Campaigns',
        'SELECT COUNT(*) AS totalStudents FROM Students',
        'SELECT COUNT(*) AS totalAccounts FROM Social_Media_Accounts',
        'SELECT platform, COUNT(*) AS totalAccounts FROM Social_Media_Accounts GROUP BY platform'
    ];

    Promise.all(
        queries.map(query =>
            new Promise((resolve, reject) => {
                db.query(query, (err, results) => {
                    if (err) reject(err);
                    else resolve(results);
                });
            })
        )
    )
    .then(results => {
        res.json({
            totalCampaigns: results[0][0].totalCampaigns,
            totalStudents: results[1][0].totalStudents,
            totalAccounts: results[2][0].totalAccounts,
            platformStats: results[3]
        });
    })
    .catch(err => {
        res.status(500).json({ message: err.message });
    });
});

console.log("AFTER REPORTS ROUTE");



// Recent Activity API
app.get('/api/recent-activity', (req, res) => {  
    console.log("RECENT ACTIVITY ROUTE HIT"); 

    const sql = `
        SELECT *
        FROM (
            SELECT
                'Student' AS activity_type,
                CONCAT('New student added: ', full_name) AS description,
                created_at
            FROM Students

            UNION ALL

            SELECT
                'Social Account' AS activity_type,
                CONCAT('New ', platform, ' account added: @', username) AS description,
                created_at
            FROM Social_Media_Accounts

            UNION ALL

            SELECT
                'Campaign' AS activity_type,
                CONCAT('New campaign created: ', campaign_name) AS description,
                created_at
            FROM Campaigns
        ) AS activities
        ORDER BY created_at DESC
        LIMIT 10
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log("Recent Activity Error:", err);
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json(results);
    });
});




// Test database connection
app.get('/api/test-db', (req, res) => {
    db.query('SELECT 1 AS result', (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json({
            success: true,
            message: 'Database working successfully!',
            data: results
        });
    });
});

console.log("Influencers API Registered");

console.log(
    app.router.stack                                  
        .map(layer => layer.route?.path)
        .filter(Boolean)
);

console.log("REPORTS ROUTE LOADED");

console.log(
    "INFLUENCER METHODS:",
    app.router.stack
        .filter(layer => layer.route?.path === '/api/influencers')
        .map(layer => layer.route.methods)
);


// Common College Password Login
app.post('/api/login', (req, res) => {
    const { password } = req.body;

    if (password === process.env.CIMS_PASSWORD) {
        return res.json({
            success: true,
            message: "Login successful!"
        });
    }

    res.status(401).json({
        success: false,
        message: "Incorrect college password!"
    });
});


// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
}); 











