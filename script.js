$(function () {
  // Initialize FlipClock
  var clock = $(".clock").FlipClock(0, {
    clockFace: "HourlyCounter",
    autoStart: false,
    countdown: false
  });

  const $timeLabel = $("#time-label");
  let currentTimeInterval;

  // Show current time
  function showCurrentTime() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes().toString().padStart(2, "0");
    let ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    $timeLabel.text(`${hours}:${minutes} ${ampm}`);
  }

  showCurrentTime();
  currentTimeInterval = setInterval(showCurrentTime, 60000);

  // Mode dropdown handler
  $("#modeSelect").on("change", function () {
    const mode = $(this).val();
    if (mode === "timer") {
      $(".input-area, .button-row").show();
      clock.setCountdown(true);
      clock.setTime(0);
      clock.stop();
    } else if (mode === "stopwatch") {
      $(".input-area").hide();
      $(".button-row").show();
      clock.setCountdown(false);
      clock.setTime(0);
      clock.stop();
    } else if (mode === "clock") {
      $(".input-area, .button-row").hide();
      clock.setTime(0);
      clock.stop();
    }
  });

  $("#modeSelect").trigger("change");

  // Flip sound
  const flipAudio = document.getElementById("flip-sound");
  if (flipAudio) flipAudio.loop = true;

  // Timer function
  function startTimer() {
    const h = parseInt($("#hoursInput").val()) || 0;
    const m = parseInt($("#minutesInput").val()) || 0;
    const s = parseInt($("#secondsInput").val()) || 0;
    const totalSeconds = h * 3600 + m * 60 + s;
    if (totalSeconds <= 0) return;

    clearInterval(currentTimeInterval);

    const endTime = new Date();
    endTime.setSeconds(endTime.getSeconds() + totalSeconds);

    function showEndTime() {
      let hours = endTime.getHours();
      let minutes = endTime.getMinutes().toString().padStart(2, "0");
      let ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      $timeLabel.text(`${hours}:${minutes} ${ampm}`);
    }

    showEndTime();

    clock.setCountdown(true);
    clock.setTime(totalSeconds);
    clock.start();

    if (flipAudio) {
      flipAudio.currentTime = 0;
      flipAudio.play().catch(() => {});
    }

    // Timer check for completion
    const timerCheck = setInterval(() => {
      const remaining = Math.floor(clock.getTime());

      // ✅ Fix: trigger when remaining hits *0 or less*
      if (remaining <= 0) {
        clearInterval(timerCheck);

        // Small delay ensures visual sync to 00:00
        setTimeout(() => {
          clock.stop();
          clock.setTime(0); // force display to 00:00
          if (flipAudio) flipAudio.pause();

          // 🎉 Play celebration sound
          const celebrationAudio = new Audio("celebration_sound.mp3");
          celebrationAudio.play().catch(err => console.warn("Celebration sound error:", err));

          // 🎊 Confetti animation
          if (typeof confetti === "function") {
            confetti({
              particleCount: 150,
              spread: 80,
              origin: { y: 0.6 }
            });
          }

          // Restore live time display
          showCurrentTime();
          currentTimeInterval = setInterval(showCurrentTime, 60000);
        }, 800);
      }
    }, 300); // check every 300ms
  }

  // Start button
  $("#startBtn").on("click", function () {
    const mode = $("#modeSelect").val();
    if (mode === "timer") {
      startTimer();
    } else if (mode === "stopwatch") {
      clock.setCountdown(false);
      clock.start();
      if (flipAudio) {
        flipAudio.currentTime = 0;
        flipAudio.play().catch(() => {});
      }
    }
  });

  // Pause button
  $("#pauseBtn").on("click", function () {
    clock.stop();
    if (flipAudio) flipAudio.pause();
  });

  // Reset button
  $("#resetBtn").on("click", function () {
    clock.setTime(0);
    clock.stop();
    if (flipAudio) flipAudio.pause();

    const mode = $("#modeSelect").val();
    if (mode === "timer") {
      $("#hoursInput, #minutesInput, #secondsInput").val("");
      showCurrentTime();
      currentTimeInterval = setInterval(showCurrentTime, 60000);
    }
  });

  // Maximize container
  const container = document.querySelector('.container');
  const arrow = document.getElementById('maximizeArrow');
  const dropdown = document.querySelector('.dropdown');

  arrow.addEventListener('click', () => {
    container.classList.toggle('maximized');
    dropdown.style.display = container.classList.contains('maximized') ? 'none' : 'block';
  });
});
