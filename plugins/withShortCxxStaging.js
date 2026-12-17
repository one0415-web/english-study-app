const { withAppBuildGradle } = require("expo/config-plugins");

const CXX_STAGING_DIR = "C:/x";
const OBJECT_PATH_MAX_ARGUMENT = "-DCMAKE_OBJECT_PATH_MAX=250";

const withShortCxxStaging = (config) =>
  withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    if (!contents.includes("buildStagingDirectory")) {
      const androidBlock = contents.match(/^android\s*\{/m);

      if (!androidBlock || androidBlock.index === undefined) {
        throw new Error("Could not find android block in app/build.gradle");
      }

      const insertionIndex = androidBlock.index + androidBlock[0].length;
      const nativeBuildBlock = `
    externalNativeBuild {
        cmake {
            buildStagingDirectory file("${CXX_STAGING_DIR}")
        }
    }
`;

      contents =
        contents.slice(0, insertionIndex) + nativeBuildBlock + contents.slice(insertionIndex);
    }

    if (!contents.includes(OBJECT_PATH_MAX_ARGUMENT)) {
      const defaultConfigBlock = contents.match(/^([ \t]*)defaultConfig[ \t]*\{/m);

      if (!defaultConfigBlock || defaultConfigBlock.index === undefined) {
        throw new Error("Could not find defaultConfig block in app/build.gradle");
      }

      const indent = defaultConfigBlock[1];
      const insertionIndex = defaultConfigBlock.index + defaultConfigBlock[0].length;
      const cmakeArgumentsBlock = `
${indent}    externalNativeBuild {
${indent}        cmake {
${indent}            arguments "${OBJECT_PATH_MAX_ARGUMENT}"
${indent}        }
${indent}    }
`;

      contents =
        contents.slice(0, insertionIndex) + cmakeArgumentsBlock + contents.slice(insertionIndex);
    }

    modConfig.modResults.contents = contents;

    return modConfig;
  });

module.exports = withShortCxxStaging;
