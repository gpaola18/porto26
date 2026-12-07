
interface SkillGroup {
  name: string;
  skills: string[];
}

interface SkillsTableProps {
  groups: SkillGroup[];
}

/**
 * Skills on /about, grouped. Each group reuses the Education/Experience row
 * shape (label in a left column, content beside it) so the page reads as one
 * system. No box, no hairlines. /resume has its own flat list at print
 * density, from the same data in content/profile.ts.
 */
export function SkillsTable({ groups }: SkillsTableProps) {
  return (
    <div className="skills-groups">
      {groups.map((group) => (
        <div key={group.name} className="skills-group experience-row">
          <h3 className="skills-group-name">{group.name}</h3>
          <ul className="skills-list">
            {group.skills.map((skill) => (
              <li key={skill}>
                {skill}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
