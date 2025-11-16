import subprocess, platform

def run():
    print("\n[>] Running jOOQ code generation...")
    gradlew = "gradlew.bat" if platform.system() == "Windows" else "./gradlew"
    result = subprocess.run(
        [gradlew, "generateJooq"],
        cwd="../server",
        shell=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL
    )

    if result.returncode == 0:
        print("[+] jOOQ code generation completed successfully!")
    else:
        print("[-] jOOQ code generation failed!")

    return result.returncode

if __name__ == "__main__":
    run()
