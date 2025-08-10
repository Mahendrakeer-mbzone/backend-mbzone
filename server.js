const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRouter');
const AdminRoutes = require('./routes/AdminRoutes');
const userRoutes = require('./routes/userRoutes'); // ✅ Add this import
const balanceRoutes = require('./routes/balanceRoutes');
const eventRoutes = require('./routes/eventRoutes');
const eventMatchRoutes = require('./routes/eventMatchRoutes')
const mathchesHistoryRoutes = require('./routes/mathchesHistoryRoutes')
const supportHelpRoutes = require('./routes/supportHelpRoutes');



dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Routes
app.use('/api/auth/wallet', balanceRoutes);
app.use('/api/auth', authRoutes);
// app.use('/api/tournaments', tournamentRoutes);       // For public tournament APIs
app.use('/api/admin', AdminRoutes);
// app.use('/api/auth',notificationRoutes)
app.use('/api/tournaments', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/events/matches', eventMatchRoutes);
app.use('/api/matches-history',mathchesHistoryRoutes)
app.use('/api/user/support-help', supportHelpRoutes);




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
