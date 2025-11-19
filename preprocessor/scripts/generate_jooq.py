import subprocess, platform
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from logger import log

def run():
    log('>', "Running jOOQ code generation...", new_line=True)
    gradlew = "gradlew.bat" if platform.system() == "Windows" else "./gradlew"
    result = subprocess.run(
        [gradlew, "generateJooq"],
        cwd="../server",
        shell=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL
    )

    if result.returncode == 0:
        log('+', "jOOQ code generation completed successfully!")
    else:
        log('-', "jOOQ code generation failed!")

    return result.returncode

if __name__ == "__main__":
    run()
