-- AlterTable
ALTER TABLE "Resume" ADD COLUMN     "parsedLevel" TEXT,
ADD COLUMN     "parsedRole" TEXT,
ADD COLUMN     "parsedSkills" TEXT[],
ADD COLUMN     "parsedYears" INTEGER;
