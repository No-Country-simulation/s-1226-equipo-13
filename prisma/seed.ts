async function main() {
  console.info("Seed placeholder: el equipo Back definira los datos semilla.");
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
