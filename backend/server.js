console.log("SERVER FILE LOADED");
console.log(__filename);
const bcrypt = require("bcrypt");
const db = require("./config/db");
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// app.get("/", (req, res) => {
//     res.send("Collaborative DSA Portal Backend Running");
// });

// app.get("/", (req, res) => {
//     res.send("HELLO RUPAM TEST 123");
// });

app.get("/", (req, res) => {
    console.log("HOME ROUTE HIT");
    res.send("HELLO RUPAM TEST 123");
});

app.get("/api/users", (req, res) => {
    res.json([
        {
            id: 1,
            name: "Rupam",
            email: "rupam@gmail.com"
        }
    ]);
});





app.get("/api/problems", (req, res) => {

    console.log("PROBLEMS API HIT");

    db.query(
        "SELECT * FROM problems",
        (err, result) => {

            console.log("DATABASE RESULT:", result);

            if (err) {
                console.log(err);
                res.status(500).json(err);
            } else {
                res.json(result);
            }
        }
    );
});

app.get("/api/problems/:id", (req, res) => {

    const problemId = req.params.id;

    db.query(
        "SELECT * FROM problems WHERE problem_id = ?",
        [problemId],
        (err, result) => {

            if (err) {
                console.log(err);
                res.status(500).json(err);
            } else {
                res.json(result[0]);
            }
        }
    );
});

app.get("/api/leaderboard", (req, res) => {

    db.query(
        `SELECT
            user_id,
            name,
            score
         FROM users
         ORDER BY score DESC`,
        (err, result) => {

            if (err) {

                console.log(err);
                res.status(500).json(err);

            } else {

                res.json(result);

            }

        }
    );

});
        

app.get("/api/dashboard", (req, res) => {

    const dashboardData = {};

    db.query(
        "SELECT COUNT(*) AS totalProblems FROM problems",
        (err, problemResult) => {

            if (err) return res.status(500).json(err);

            dashboardData.totalProblems =
                problemResult[0].totalProblems;

            db.query(
                "SELECT COUNT(*) AS totalProblemDiscussions FROM discussions",
                (err, discussionResult) => {

                    if (err) return res.status(500).json(err);

                    dashboardData.totalProblemDiscussions =
                        discussionResult[0].totalProblemDiscussions;

                    db.query(
                        "SELECT COUNT(*) AS totalCommunityPosts FROM community_posts",
                        (err, communityResult) => {

                            if (err) return res.status(500).json(err);

                            dashboardData.totalCommunityPosts =
                                communityResult[0].totalCommunityPosts;

                            db.query(
                                "SELECT COUNT(*) AS totalUsers FROM users",
                                (err, userResult) => {

                                    if (err) return res.status(500).json(err);

                                    dashboardData.totalUsers =
                                        userResult[0].totalUsers;

                                    res.json(dashboardData);

                                }
                            );

                        }
                    );

                }
            );

        }
    );

});
app.get("/api/discussions/:problemId", (req, res) => {

    const problemId = req.params.problemId;

    db.query(
        `SELECT
            d.*,
            u.name
         FROM discussions d
         JOIN users u
         ON d.user_id = u.user_id
         WHERE d.problem_id = ?
         ORDER BY d.discussion_id DESC`,
        [problemId],
        (err, result) => {

            if (err) {

                console.log(err);

                res.status(500).json(err);

            } else {

                res.json(result);

            }

        }
    );

});

app.post("/api/register", (req, res) => {

    const { name, email, password } = req.body;

    bcrypt.hash(password, 10, (err, hashedPassword) => {

        if(err){

            return res.status(500).json({
                success:false,
                message:"Encryption Failed"
            });

        }

        db.query(
            "INSERT INTO users(name, email, password) VALUES(?,?,?)",
            [name, email, hashedPassword],
            (err, result) => {

                if (err) {

                    if (err.code === "ER_DUP_ENTRY") {

                        return res.json({
                            success: false,
                            message: "User already exists. Please login."
                        });

                    }

                    console.log(err);

                    return res.status(500).json({
                        success: false,
                        message: "Registration Failed"
                    });

                }

                res.json({
                    success: true,
                    message: "Registration Successful"
                });

            }
        );

    });

});
app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({
                    success: false
                });

            }

            if (result.length === 0) {

                return res.json({
                    success: false,
                    message: "Invalid Email or Password"
                });

            }

            bcrypt.compare(
                password,
                result[0].password,
                (err, isMatch) => {

                    if (err) {

                        console.log(err);

                        return res.status(500).json({
                            success: false
                        });

                    }

                    if (isMatch) {

                        res.json({
                            success: true,
                            user_id: result[0].user_id,
                            name: result[0].name,
                            email: result[0].email
                        });

                    } else {

                        res.json({
                            success: false,
                            message: "Invalid Email or Password"
                        });

                    }

                }
            );

        }
    );

});
app.post("/api/discussions", (req, res) => {

    const { user_id, problem_id, title, content } = req.body;

    db.query(
        "INSERT INTO discussions(user_id,problem_id,title,content) VALUES(?,?,?,?)",
        [user_id, problem_id, title, content],
        (err, result) => {

            if (err) {

                console.log(err);

                res.status(500).json({
                    message: "Failed"
                });

            } else {

    db.query(
        "UPDATE users SET score = score + 10 WHERE user_id = ?",
        [user_id],
        (err2, result2) => {

            if (err2) {

                console.log(err2);

                res.status(500).json({
                    message: "Score Update Failed"
                });

            } else {

                res.json({
                    message: "Discussion Posted Successfully"
                });

            }

        }
    );

}
        }
    );

});
app.post("/api/community", (req, res) => {

    const { user_id, title, category, content } = req.body;

    db.query(
        "INSERT INTO community_posts(user_id,title,category,content) VALUES(?,?,?,?)",
       [user_id, title, category, content],
        (err, result) => {

            if (err) {

                console.log(err);

                res.status(500).json({
                    message: "Failed"
                });

            } else {

    db.query(
        "UPDATE users SET score = score + 10 WHERE user_id = ?",
        [user_id],
        (err2, result2) => {

            if (err2) {

                console.log(err2);

                res.status(500).json({
                    message: "Score Update Failed"
                });

            } else {

                res.json({
                    message: "Community Post Added Successfully"
                });

            }

        }
    );

}

        }
    );

});

app.get("/api/community", (req, res) => {

    db.query(
        `SELECT
            c.post_id,
            c.user_id,
            c.title,
            c.category,
            c.content,
            c.created_at,
            u.name
         FROM community_posts c
         JOIN users u
         ON c.user_id = u.user_id
         ORDER BY c.post_id DESC`,
        (err, result) => {

            if (err) {

                res.status(500).json(err);

            } else {

                res.json(result);

            }

        }
    );

});

app.delete("/api/discussions/:id", (req, res) => {

    const discussionId = req.params.id;

    db.query(
        "SELECT user_id FROM discussions WHERE discussion_id = ?",
        [discussionId],
        (err, result) => {

            if (err || result.length === 0) {

                return res.status(500).json({
                    message: "Discussion Not Found"
                });

            }

            const userId = result[0].user_id;

            db.query(
                "DELETE FROM discussions WHERE discussion_id = ?",
                [discussionId],
                (err, result) => {

                    if (err) {

                        return res.status(500).json({
                            message: "Delete Failed"
                        });

                    }res.json({
    message: "Discussion Deleted Successfully"
});

                }
            );

        }
    );

});

app.delete("/api/community/:id", (req, res) => {

    const postId = req.params.id;

    db.query(
        "DELETE FROM community_posts WHERE post_id = ?",
        [postId],
        (err, result) => {

            if (err) {

                res.status(500).json({
                    message: "Delete Failed"
                });

            } else {

                res.json({
                    message: "Post Deleted Successfully"
                });

            }

        }
    );

});
app.get("/api/userslist", (req, res) => {

    db.query(
        `SELECT
            user_id,
            name,
            score
         FROM users
         ORDER BY score DESC`,
        (err, result) => {

            if (err) {

                console.log(err);
                return res.status(500).json(err);

            }

            res.json(result);

        }
    );

});
app.get("/api/communitylist", (req, res) => {

    db.query(
        `SELECT
            post_id,
            category,
            title,
            user_id
         FROM community_posts
         ORDER BY post_id DESC`,
        (err, result) => {

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);
        }
    );

});

app.get("/api/discussionlist", (req, res) => {

    db.query(
        `SELECT
            discussion_id,
            problem_id,
            title,
            user_id
         FROM discussions
         ORDER BY discussion_id DESC`,
        (err, result) => {

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);
        }
    );

});
app.get("/api/problemslist", (req, res) => {

    db.query(
        `SELECT
            problem_id,
            title,
            difficulty
         FROM problems`,
        (err, result) => {

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);

        }
    );

});

app.get("/api/discussionlist", (req, res) => {

    db.query(
        `SELECT
            discussion_id,
            problem_id,
            title,
            user_id
         FROM discussions
         ORDER BY discussion_id DESC`,
        (err, result) => {

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);
        }
    );

});

app.post("/api/discussionreply", (req, res) => {

    const {
        discussion_id,
        user_id,
        reply_text
    } = req.body;

    db.query(

        `INSERT INTO discussion_replies
        (discussion_id,user_id,reply_text)
        VALUES(?,?,?)`,

        [discussion_id,user_id,reply_text],

        (err,result) => {

            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Reply Failed"
                });

            }

            db.query(
    "UPDATE users SET score = score + 5 WHERE user_id = ?",
    [user_id],
    (err2, result2) => {

        if(err2){

            return res.status(500).json({
                message: "Score Update Failed"
            });

        }

        res.json({
            message: "Reply Added Successfully"
        });

    }
);

        }

    );

});

app.get("/api/discussionreply/:discussionId", (req,res) => {

    const discussionId =
        req.params.discussionId;

    db.query(

        `SELECT
            r.reply_id,
            r.reply_text,
            r.created_at,
            u.name
         FROM discussion_replies r
         JOIN users u
         ON r.user_id = u.user_id
         WHERE r.discussion_id = ?
         ORDER BY r.reply_id ASC`,

        [discussionId],

        (err,result) => {

            if(err){

                return res.status(500).json(err);

            }

            res.json(result);

        }

    );

});

app.post("/api/communityreply", (req, res) => {

    const {
        post_id,
        user_id,
        reply_text
    } = req.body;

    db.query(

        `INSERT INTO community_replies
        (post_id,user_id,reply_text)
        VALUES(?,?,?)`,

        [post_id,user_id,reply_text],

        (err,result) => {

            if(err){

                console.log(err);

                return res.status(500).json({
                    message:"Reply Failed"
                });

            }

            db.query(
    "UPDATE users SET score = score + 5 WHERE user_id = ?",
    [user_id],
    (err2, result2) => {

        if(err2){

            return res.status(500).json({
                message: "Score Update Failed"
            });

        }

        res.json({
            message: "Reply Added Successfully"
        });

    }
);

        }

    );

});

app.get("/api/communityreply/:postId", (req,res) => {

    const postId = req.params.postId;

    db.query(

        `SELECT
            r.reply_id,
            r.reply_text,
            r.created_at,
            u.name
         FROM community_replies r
         JOIN users u
         ON r.user_id = u.user_id
         WHERE r.post_id = ?
         ORDER BY r.reply_id ASC`,

        [postId],

        (err,result) => {

            if(err){

                return res.status(500).json(err);

            }

            res.json(result);

        }

    );

});

app.listen(5000, () => {
    console.log("Server Running On Port 5000");
});