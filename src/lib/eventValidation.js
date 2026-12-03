import Swal from "sweetalert2";

export function isFutureEventDate(dateInput) {
    if (!dateInput) return false;
    const selected = new Date(dateInput);
    if (Number.isNaN(selected.getTime())) return false;
    return selected.getTime() > Date.now();
}

export function isValidHttpUrl(value) {
    if (!value || !value.trim()) return false;
    try {
        const parsed = new URL(value.trim());
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

export function getMinFutureDateTimeLocal() {
    const future = new Date(Date.now() + 60 * 60 * 1000);
    const offsetMs = future.getTimezoneOffset() * 60 * 1000;
    return new Date(future.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function toDateTimeLocalValue(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "";
    const offsetMs = d.getTimezoneOffset() * 60 * 1000;
    return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

export async function validateEventPayload(payload) {
    const title = (payload.title || "").trim();
    const description = (payload.description || "").trim();
    const eventType = (payload.eventType || payload.category || "").trim();
    const thumbnail = (payload.thumbnail || payload.imageUrl || "").trim();
    const location = (payload.location || "").trim();
    const dateValue = payload.date || payload.eventDate || "";

    if (title.length < 3) {
        await Swal.fire({
            icon: "error",
            title: "Invalid Title",
            text: "Please enter an event title of at least 3 characters.",
            confirmButtonColor: "#059669",
        });
        return null;
    }

    if (!eventType) {
        await Swal.fire({
            icon: "error",
            title: "Event Type Required",
            text: "Please select an event type (Cleanup, Plantation, Donation, etc.).",
            confirmButtonColor: "#059669",
        });
        return null;
    }

    if (location.length < 3) {
        await Swal.fire({
            icon: "error",
            title: "Location Required",
            text: "Please enter a valid event location.",
            confirmButtonColor: "#059669",
        });
        return null;
    }

    if (!isFutureEventDate(dateValue)) {
        await Swal.fire({
            icon: "error",
            title: "Past or Invalid Date",
            text: "Event date must be in the future. Past dates are not allowed.",
            confirmButtonColor: "#059669",
        });
        return null;
    }

    if (!isValidHttpUrl(thumbnail)) {
        await Swal.fire({
            icon: "error",
            title: "Invalid Image URL",
            text: "Please enter a valid http:// or https:// thumbnail image URL.",
            confirmButtonColor: "#059669",
        });
        return null;
    }

    if (description.length < 10) {
        await Swal.fire({
            icon: "error",
            title: "Description Too Short",
            text: "Please provide a description of at least 10 characters.",
            confirmButtonColor: "#059669",
        });
        return null;
    }

    return {
        title,
        description,
        eventType,
        thumbnail,
        location,
        date: new Date(dateValue).toISOString(),
    };
}