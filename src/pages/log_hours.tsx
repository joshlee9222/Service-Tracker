import { useNavigate, useParams } from "react-router";
import TopNavBar from "../components/top_nav_bar";
import { useState } from "react";

import "../style/log_hours.css";
import { Experience, Organization, User } from "../schema";
import { parse_date } from "../helpers";
import { SupabaseClient } from "@supabase/supabase-js";

interface Props {
  supabase: SupabaseClient<any, "public", any>;
  clerk_session: any;
  user: User | null;
  orgs: Organization[];
  setUser: (usr: User) => void;
  myExperiences: Experience[];
  setMyExperiences: (data: Experience[]) => void;
}

const LogHours: React.FC<Props> = (props: Props) => {
  const navigate = useNavigate();
  const { organization_name } = useParams();
  const [date, setDate] = useState(
    `${new Date().getMonth() + 1}/${new Date().getDate()}/${
      new Date().getFullYear() - 2000
    }`
  );
  const [selected_role, setRole] = useState("Other");
  const org: Organization | null = props.orgs.filter(
    (org) => org.url_name == organization_name
  )[0];
  const [other_role, setOtherRole] = useState("");
  const [custom_org_name, setCustomOrgName] = useState("");
  const [duration, setDuration] = useState("");
  const [count_towards_award, setCountTowardsAward] = useState(true);
  const parsed_date = parse_date(date);
  const validDate = parsed_date != null;
  // A blank duration means the 60 minutes shown as the placeholder
  const minutes = duration.trim() == "" ? 60 : Number(duration);
  const validDuration = Number.isFinite(minutes) && minutes > 0;
  const submit = () => {
    if (!parsed_date) return;
    if (!validDuration) return;
    if (!props.user) return alert("User is not signed in");
    const object = {
      duration: minutes,
      role:
        selected_role == "Other" || organization_name == "custom"
          ? other_role
          : selected_role,
      random_user_id: props.user!.random_id,
      org_name: organization_name == "custom" ? custom_org_name : org?.name,
      time: parsed_date.toISOString(),
      count_towards_award,
    };
    props.supabase
      .from("experiences")
      .insert(object)
      // Return the saved row so the local copy has its database id
      .select()
      .single()
      .then(({ data, error }) => {
        if (error) return alert("Database could not be updated");
        props.setMyExperiences(props.myExperiences.concat(data));
        navigate(-1);
      });
  };
  return (
    <>
      <TopNavBar user={props.user} title="Log Hours"></TopNavBar>
      <div className="page narrow-page" id="log_hours">
        {org && org.name && <div>Log for {org.name}</div>}
        {(!org || organization_name == "custom") && (
          <input
            value={custom_org_name}
            onChange={(e) => setCustomOrgName(e.target.value)}
            placeholder={"Name of Organization"}
            type="text"
          ></input>
        )}
        <h2>Enter date</h2>
        <input
          type="text"
          className={
            validDate ? "log_hours_date" : "log_hours_date input_invalid"
          }
          value={date}
          placeholder="Enter date"
          onChange={(e) => setDate(e.target.value)}
        ></input>
        <h2>Select your role</h2>
        <div className="roles_list">
          {org &&
            org.roles.map((role: any) => {
              return (
                <div key={role.name}>
                  <input
                    type="radio"
                    id={role.name.replace(/ /g, "")}
                    checked={selected_role == role.name}
                    onChange={() => setRole(role.name)}
                  ></input>
                  <label htmlFor={role.name.replace(/ /g, "")}>
                    {role.name}
                  </label>
                </div>
              );
            })}
          {organization_name != "custom" && (
            <div>
              <input
                type="radio"
                id="other"
                checked={selected_role == "Other"}
                onChange={() => setRole("Other")}
              ></input>
              <label htmlFor="other">Other</label>
            </div>
          )}
          {(selected_role == "Other" || organization_name == "custom") && (
            <input
              type="text"
              value={other_role}
              onChange={(e) => setOtherRole(e.target.value)}
              placeholder="Worker"
            ></input>
          )}
        </div>
        <h2>How long did you work for?</h2>
        <div className="duration_holder">
          <input
            type="text"
            className={
              validDuration ? "log_duration" : "log_duration input_invalid"
            }
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder={"60"}
          ></input>
          <span>minutes</span>
        </div>
        <div>
          <input
            type="checkbox"
            checked={count_towards_award}
            onChange={(e) => setCountTowardsAward(e.target.checked)}
            id="count_exp"
          ></input>
          <label htmlFor="count_exp">Include in totals</label>
        </div>
        <button
          onClick={submit}
          className={validDate && validDuration ? "" : "input_invalid"}
        >
          Submit
        </button>
        {(!validDate && (
          <div className="error_message">
            Error: date must be a real date in format "mm/dd/yy"
          </div>
        )) ||
          (!validDuration && (
            <div className="error_message">
              Error: duration must be a number above 0
            </div>
          ))}
      </div>
    </>
  );
};

export default LogHours;
