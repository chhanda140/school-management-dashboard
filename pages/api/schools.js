import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "schools.json");

function readData() {
  try {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export default function handler(req, res) {
  if (req.method === "GET") {
    const schools = readData();
    res.status(200).json(schools);
  }

  else if (req.method === "POST") {
    const { name, location, students } = req.body;
    if (!name || !location || !students) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const schools = readData();
    const newSchool = {
      id: Date.now().toString(),
      name,
      location,
      students,
    };
    schools.push(newSchool);
    writeData(schools);

    res.status(201).json(newSchool);
  }

  else if (req.method === "PUT") {
    const { id } = req.query;
    const { name, location, students } = req.body;
    let schools = readData();

    const index = schools.findIndex((s) => s.id === id);
    if (index === -1) {
      return res.status(404).json({ message: "School not found" });
    }

    schools[index] = { ...schools[index], name, location, students };
    writeData(schools);

    res.status(200).json(schools[index]);
  }

  else if (req.method === "DELETE") {
    const { id } = req.query;
    let schools = readData();

    const newSchools = schools.filter((s) => s.id !== id);
    if (newSchools.length === schools.length) {
      return res.status(404).json({ message: "School not found" });
    }

    writeData(newSchools);
    res.status(200).json({ message: "School deleted" });
  }

  else {
    res.status(405).json({ message: "Method not allowed" });
  }
}