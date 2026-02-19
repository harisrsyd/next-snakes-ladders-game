# 🎲 Educational Snakes & Ladders Game

An interactive **Snakes and Ladders** game designed for classroom use. Teachers can create custom question banks, and students play together on a shared screen with educational questions appearing at ladders and snakes.

## 🌟 Features

- ✅ **Teacher Authentication** - Secure signup/login with JWT
- ✅ **Room Management** - Create multiple rooms for different classes
- ✅ **Question Bank Editor** - Add custom questions with multiple-choice answers
- ✅ **Local Multiplayer** - 2-6 players on one shared screen
- ✅ **Dynamic Game Board** - 10x10 grid with 8 ladders and 8 snakes
- ✅ **Educational Quiz** - Questions appear on snake/ladder encounters
- ✅ **MongoDB Integration** - Persistent storage for questions and rooms

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd snakes-ladders-game
```

2. Install dependencies
```bash
npm install
```

3. Create `.env.local`
```env
MONGODB_URI=mongodb://localhost:27017/snakes-ladders-game
JWT_SECRET=your-secret-key-here
```

4. Start the development server
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## 📖 How to Use

1. **Sign up** as a teacher
2. **Create a room** for your class
3. **Add questions** to the question bank
4. Click **Play** to start the game
5. **Add players** (2-6 students)
6. Students take turns rolling dice and answering questions!

## 🎮 Game Rules

- **Ladders:** Correct answer = climb up, wrong answer = stay
- **Snakes:** Correct answer = stay safe, wrong answer = descend
- First player to reach square 100 wins!

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Database:** MongoDB with Mongoose
- **Auth:** JWT with bcryptjs
- **State:** Zustand
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React

## 📁 Project Structure

```
src/
├── app/
│   ├── api/          # API routes (auth, rooms)
│   ├── auth/         # Login/Signup page
│   ├── dashboard/    # Teacher dashboard
│   ├── room/[id]/    # Question editor
│   └── game/[id]/    # Game board
├── lib/              # Database connection, JWT, bcrypt
├── models/           # Mongoose schemas
├── store/            # Zustand state management
└── utils/            # Game logic utilities
```

## 📝 License

MIT


You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
