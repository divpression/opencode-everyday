import ponytail from './.opencode/plugins/ponytail.mjs';

const procedures = {
  'ponytail-audit': 'Audit a repository or folder',
  'ponytail-debt': 'List deliberate shortcuts in comments',
  'ponytail-review': 'Review a change or named files',
  'ponytail-help': 'Show the OpenCode mode and command reference',
  'ponytail-gain': 'Show the published Ponytail benchmark',
};

export default {
  id: ponytail.id,
  async setup(ctx) {
    await ponytail.setup(ctx);
    await ctx.command.transform((editor) => {
      for (const [name, description] of Object.entries(procedures)) {
        editor.add({
          name,
          description,
          async execute({ sessionID, prompt, delivery }) {
            // Select by ID at invocation so OpenCode can resolve the project's override.
            const skills = [...(prompt.skills ?? [])];
            if (!skills.some((skill) => skill.id === name)) skills.push({ id: name });
            await ctx.session.prompt({
              ...prompt,
              text: prompt.text || `Use the attached ${name} skill.`,
              skills,
              sessionID,
              delivery,
            });
          },
        });
      }
    });
  },
};
